"""Advanced skill extractor using zero-shot classification.

This module uses a transformer-based zero-shot classifier to dynamically
detect both technical and soft skills in certificate text. It avoids
using fixed dictionaries and can adapt to new skills.
"""

from typing import List, Dict
import re
import os
try:
    from mindvault.modules.integrations.openai_client import extract_skills_simple as openai_extract  # type: ignore
except Exception:
    openai_extract = None  # type: ignore
try:
    from transformers import pipeline
except Exception:
    pipeline = None

# Load the zero-shot classifier once at module level
try:
    classifier = pipeline(
        "zero-shot-classification",
        model="facebook/bart-large-mnli",
        device=-1  # Use CPU, change to specific GPU index if available
    ) if pipeline is not None else None
except Exception as e:
    print(f"Warning: Could not load zero-shot model: {e}")
    classifier = None

# Skill categories to help guide the model
SKILL_CATEGORIES = [
    "programming",
    "data science",
    "machine learning",
    "cloud computing",
    "devops",
    "leadership",
    "project management",
    "communication",
    "design",
    "analysis",
    "research",
    "software development",
    "database",
    "networking",
    "security"
]

def clean_text(text: str) -> str:
    """Clean and normalize text for processing."""
    # Replace newlines and multiple spaces
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters but keep word boundaries
    text = re.sub(r'[^\w\s]', ' ', text)
    return text.strip()

def split_into_chunks(text: str, max_length: int = 512) -> List[str]:
    """Split text into chunks that fit within model's max token limit."""
    words = text.split()
    chunks = []
    current_chunk = []
    current_length = 0
    
    for word in words:
        # Rough estimate: assume average word length of 5 chars
        word_length = len(word) + 1  # +1 for space
        if current_length + word_length > max_length:
            chunks.append(' '.join(current_chunk))
            current_chunk = [word]
            current_length = word_length
        else:
            current_chunk.append(word)
            current_length += word_length
            
    if current_chunk:
        chunks.append(' '.join(current_chunk))
    return chunks

def extract_skills(text: str) -> List[str]:
    """Extract skills from text using zero-shot classification.
    
    Returns:
        List of skill names detected in the text
    """
    try:
        if openai_extract and os.environ.get("OPENAI_API_KEY"):
            res = openai_extract(text)
            if res:
                return sorted(list(set(res)))
    except Exception:
        pass

    if not classifier:
        t = clean_text(text or "").lower()
        if not t:
            return []
        candidate_skills = [
            "python","java","c++","c","javascript","typescript","html","css","react","node",
            "sql","mysql","postgresql","mongodb","docker","kubernetes","aws","azure","gcp",
            "linux","git","devops","data science","machine learning","deep learning","nlp",
            "computer vision","pandas","numpy","scikit-learn","tensorflow","pytorch","matplotlib",
            "leadership","communication","teamwork","project management","agile","scrum","design",
            "ui","ux","security","networking","cloud","database","analysis","research"
        ]
        found = set()
        for sk in candidate_skills:
            pat = re.escape(sk)
            if re.search(rf"\b{pat}\b", t):
                found.add(sk)
        return sorted(list(found))

    # Clean and prepare text
    text = clean_text(text)
    if not text:
        return []

    # Split text into manageable chunks
    chunks = split_into_chunks(text)
    
    # Process each chunk with the classifier
    skills_set = set()  # Use set to avoid duplicates
    for chunk in chunks:
        # Classify text against skill categories
        result = classifier(
            chunk,
            candidate_labels=SKILL_CATEGORIES,
            multi_label=True
        )
        
        # Add skills with confidence > 0.3
        for label, score in zip(result["labels"], result["scores"]):
            if score > 0.3:
                skills_set.add(label)

    # Convert set to sorted list for consistent output
    return sorted(list(skills_set))


__all__ = ["extract_skills"]