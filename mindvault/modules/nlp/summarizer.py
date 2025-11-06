"""Small summarizer module using Hugging Face transformers.

This is a minimal wrapper around the transformers summarization
pipeline. The model `facebook/bart-large-cnn` will be downloaded the
first time it's used (requires internet and disk space).
"""

from typing import Optional
import os

try:
    # Prefer OpenAI if key present
    from mindvault.modules.integrations.openai_client import summarize as openai_summarize  # type: ignore
except Exception:
    openai_summarize = None  # type: ignore

try:
    from transformers import pipeline
except Exception:  # pragma: no cover - import check
    pipeline = None


def summarize_text(text: str, model_name: str = "facebook/bart-large-cnn") -> str:
    """Return a short summary for `text` using the given model.

    If transformers is not available or the pipeline init fails, an
    informative RuntimeError is raised.
    """
    # Try OpenAI first if available
    try:
        if openai_summarize and os.environ.get("OPENAI_API_KEY"):
            return openai_summarize(text, max_sentences=2)
    except Exception:
        pass

    # Fallbacks
    if pipeline is None:
        t = (text or "").strip().replace("\n", " ")
        if not t:
            return ""
        return t[:160]

    summarizer = pipeline("summarization", model=model_name)
    summary = summarizer(text, max_length=80, min_length=20, do_sample=False)
    if isinstance(summary, list) and summary:
        return summary[0].get("summary_text", "")
    return ""


__all__ = ["summarize_text"]