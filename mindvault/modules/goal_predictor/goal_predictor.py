"""Model-based career goal predictor using zero-shot classification.

This module uses a transformer-based classifier to predict likely career
goals based on extracted skills and certificate content. It dynamically
adapts to new combinations of skills without relying on fixed rules.
"""

from typing import List, Tuple, Dict
import os
try:
    from mindvault.modules.integrations.openai_client import predict_goal as openai_predict  # type: ignore
except Exception:
    openai_predict = None  # type: ignore
try:
    from transformers import pipeline  # type: ignore
except Exception:
    pipeline = None  # type: ignore

# Load zero-shot classifier once at module level
try:
    classifier = pipeline(
        "zero-shot-classification",
        model="facebook/bart-large-mnli",
        device=-1  # Use CPU, change to specific GPU index if available
    ) if pipeline is not None else None
except Exception as e:
    print(f"Warning: Could not load zero-shot model: {e}")
    classifier = None

# Define potential career paths (can be easily extended)
CAREER_PATHS = [
    "Data Scientist",
    "Machine Learning Engineer",
    "Software Developer",
    "DevOps Engineer",
    "Cloud Architect",
    "Data Engineer",
    "Full Stack Developer",
    "Product Manager",
    "Project Manager",
    "UI/UX Designer",
    "Security Engineer",
    "Database Administrator",
    "Business Analyst",
    "System Administrator",
    "Technical Lead"
]

def create_context(skills: List[str], text: str = "") -> str:
    """Create a context string from skills and certificate text."""
    skill_text = ", ".join(skills)
    context = f"Skills: {skill_text}"
    if text:
        # Add first 200 chars of certificate text for additional context
        context += f"\nCertificate content: {text[:200]}"
    return context


class GoalPredictor:
    """Wrapper class around a zero-shot classifier to predict career goals.

    Methods:
        - predict_goals(skills, certificate_text): returns a sorted list of
          candidate career paths with confidence scores.
        - explain_prediction(skills, predictions): returns a short textual
          explanation for the top prediction.
    """

    def __init__(self):
        if not classifier:
            # allow instance creation even if model failed to load; methods will
            # raise when used.
            self._classifier = None
        else:
            self._classifier = classifier

    def predict_goals(self, skills: List[str], certificate_text: str = "", top_k: int = 5) -> List[Dict[str, float]]:
        """Return top candidate career paths sorted by confidence.

        Output format: [{"goal": <label>, "confidence": <score>}, ...]
        """
        # Try OpenAI first if available
        try:
            if openai_predict and os.environ.get("OPENAI_API_KEY"):
                context = create_context(skills, certificate_text)
                resp = openai_predict(context)
                if resp and (resp.get("goal") or resp.get("alternatives")):
                    results: List[Dict[str, float]] = []
                    if resp.get("goal"):
                        results.append({"goal": resp["goal"], "confidence": float(resp.get("confidence", 0.0))})
                    for alt in resp.get("alternatives", [])[: max(0, top_k - len(results))]:
                        # Alternatives from LLM may not contain confidences; assign a reasonable default
                        results.append({"goal": alt, "confidence": 0.5})
                    # Trim to top_k
                    return results[:top_k]
        except Exception:
            pass

        if not self._classifier:
            # If no OpenAI and no classifier, return empty list gracefully
            return []

        if not skills:
            return []

        context = create_context(skills, certificate_text)
        result = self._classifier(
            context,
            candidate_labels=CAREER_PATHS,
            multi_label=True
        )

        alternatives = [
            {"goal": label, "confidence": float(score)}
            for label, score in zip(result["labels"], result["scores"])
        ]

        # Sort and return top_k
        alternatives.sort(key=lambda x: x["confidence"], reverse=True)
        return alternatives[:top_k]

    def explain_prediction(self, skills: List[str], predictions: List[Dict[str, float]]) -> dict:
        """Return structured prediction details for the provided predictions.

        Returns a dict with the following keys:
            - top_prediction: label of the top predicted career path
            - confidence: confidence score for the top prediction
            - alternative_paths: list of alternative predictions with confidence
            - missing_skills: list of skills that may be missing/desired for top path

        The `missing_skills` value is a lightweight placeholder (empty list)
        here; it can be enhanced with additional logic or external data.
        """
        if not predictions:
            return {
                "top_prediction": "Unknown",
                "confidence": 0.0,
                "alternative_paths": [],
                "missing_skills": [],
            }

        top = predictions[0]
        top_goal = top.get("goal", "Unknown")
        confidence = float(top.get("confidence", 0.0))

        # Use the predictions list as alternative paths
        alternative_paths = predictions

        # For now, missing_skills is left empty; future enhancement can
        # compare against role-specific skill requirements.
        missing_skills: List[str] = []

        return {
            "top_prediction": top_goal,
            "confidence": confidence,
            "alternative_paths": alternative_paths,
            "missing_skills": missing_skills,
        }


__all__ = ["GoalPredictor"]
