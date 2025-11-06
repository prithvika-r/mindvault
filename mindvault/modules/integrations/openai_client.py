"""
OpenAI helper for MindVault (no external SDK required).
- Reads OPENAI_API_KEY from environment (loads project .env if present).
- Provides summarize, extract_skills_simple, and predict_goal helpers.
- Falls back gracefully by raising RuntimeError if key missing.
"""
from typing import List, Dict
import os
import json
import urllib.request

# Minimal .env loader
_DEF_ENV_FILES = [
    os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env'),
]

def _load_env():
    if os.environ.get('OPENAI_API_KEY'):
        return
    for p in _DEF_ENV_FILES:
        try:
            if os.path.exists(p):
                with open(p, 'r', encoding='utf-8') as f:
                    for line in f:
                        line = line.strip()
                        if not line or line.startswith('#'):
                            continue
                        if '=' in line:
                            k, v = line.split('=', 1)
                            k = k.strip()
                            v = v.strip().strip('"').strip("'")
                            if k and (k not in os.environ):
                                os.environ[k] = v
        except Exception:
            pass

_load_env()

_API_URL = "https://api.openai.com/v1/chat/completions"
_MODEL = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
_HEADERS = lambda: {
    "Authorization": f"Bearer {os.environ.get('OPENAI_API_KEY','')}",
    "Content-Type": "application/json",
}

_DEF_TIMEOUT = 15

class _OpenAIUnavailable(RuntimeError):
    pass

def _ensure_key():
    if not os.environ.get('OPENAI_API_KEY'):
        raise _OpenAIUnavailable("OPENAI_API_KEY not set")


def summarize(text: str, max_sentences: int = 2) -> str:
    _ensure_key()
    if not text or not text.strip():
        return ""
    prompt = (
        "Summarize the following certificate or achievement text in "
        f"{max_sentences} concise sentence(s). Keep it factual and brief.\n\n" + text
    )
    body = {
        "model": _MODEL,
        "messages": [
            {"role": "system", "content": "You are a helpful assistant for academic certificate processing."},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 160,
    }
    req = urllib.request.Request(_API_URL, data=json.dumps(body).encode('utf-8'), headers=_HEADERS())
    with urllib.request.urlopen(req, timeout=_DEF_TIMEOUT) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    return data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()


def extract_skills_simple(text: str, top_k: int = 12) -> List[str]:
    _ensure_key()
    if not text or not text.strip():
        return []
    prompt = (
        "From the text, list relevant technical and soft skills as a comma-separated list. "
        f"Return at most {top_k} items. Only the list.\n\n" + text
    )
    body = {
        "model": _MODEL,
        "messages": [
            {"role": "system", "content": "You extract concise skill keywords from text."},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 120,
    }
    req = urllib.request.Request(_API_URL, data=json.dumps(body).encode('utf-8'), headers=_HEADERS())
    with urllib.request.urlopen(req, timeout=_DEF_TIMEOUT) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
    items = [s.strip().lower() for s in content.replace("\n", ",").split(',') if s.strip()]
    # Deduplicate and normalize
    seen = set()
    out: List[str] = []
    for it in items:
        if it not in seen:
            seen.add(it)
            out.append(it)
    return out[:top_k]


def predict_goal(text: str) -> Dict:
    _ensure_key()
    if not text or not text.strip():
        return {"goal": None, "confidence": 0.0, "alternatives": []}
    prompt = (
        "Given this student's extracted text/skills, predict the most likely career goal "
        "as a concise snake_case label (e.g., data_scientist, software_engineer, cybersecurity_analyst). "
        "Also provide 3 alternatives. Respond as JSON with keys: goal, confidence (0-1), alternatives (array).\n\n" + text
    )
    body = {
        "model": _MODEL,
        "messages": [
            {"role": "system", "content": "You predict likely career goals for students."},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 180,
    }
    req = urllib.request.Request(_API_URL, data=json.dumps(body).encode('utf-8'), headers=_HEADERS())
    with urllib.request.urlopen(req, timeout=_DEF_TIMEOUT) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    content = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
    try:
        parsed = json.loads(content)
        # normalize
        return {
            "goal": parsed.get("goal"),
            "confidence": float(parsed.get("confidence", 0.0)),
            "alternatives": parsed.get("alternatives", []) or [],
        }
    except Exception:
        # fallback simple parse
        return {"goal": content.split()[0].strip().lower().replace(' ', '_'), "confidence": 0.5, "alternatives": []}


def generate_roadmap(goal: str, skills: List[str]) -> Dict:
    """Generate a phased learning roadmap using OpenAI. Returns {'phases': [...]}.
    Each phase should have: name, description, duration_weeks, and resources list with
    {type, name, duration_weeks, difficulty}.
    """
    _ensure_key()
    prompt = (
        "You are a career mentor. Given a student's free-text goal and current skills, "
        "create a concise learning roadmap. Respond with JSON ONLY in this EXACT shape: "
        "{\"phases\":[{\"name\":...,\"description\":...,\"start_weeks_offset\":0,\"duration_weeks\":6,\"resources\":[{\"type\":\"course|project|certification\",\"name\":...,\"provider\":\"Coursera|Udemy|edX|YouTube|freeCodeCamp|OfficialDocs\",\"duration_weeks\":4,\"difficulty\":\"beginner|intermediate|advanced\"}]}]}\n\n"
        "Rules: produce exactly 6 phases; include at least one resource with type=\"certification\"; each resource MUST have a provider from the allowed set; JSON only, no extra text.\n\n"
        f"Goal: {goal}\nSkills: {', '.join(skills) or 'none'}\n"
    )
    body = {
        "model": _MODEL,
        "messages": [
            {"role": "system", "content": "You produce structured JSON plans for learning roadmaps."},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 800,
    }
    req = urllib.request.Request(_API_URL, data=json.dumps(body).encode('utf-8'), headers=_HEADERS())
    with urllib.request.urlopen(req, timeout=_DEF_TIMEOUT) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    content = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
    try:
        parsed = json.loads(content)
        if isinstance(parsed, dict) and "phases" in parsed:
            return parsed
    except Exception:
        pass
    return {"phases": []}
