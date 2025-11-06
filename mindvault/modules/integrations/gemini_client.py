"""
Gemini API helper for MindVault Roadmap generation.
- Reads GEMINI_API_KEY from environment (load project .env if present).
- Provides generate_roadmap(goal: str, skills: list[str]) -> dict with 'phases'.
- Minimal HTTP client using urllib to avoid extra deps.
"""
from typing import List, Dict
import os
import json
import urllib.request

_DEF_ENV_FILES = [
    os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env'),
]

def _load_env():
    if os.environ.get('GEMINI_API_KEY'):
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
                            k = k.strip(); v = v.strip().strip('"').strip("'")
                            if k and (k not in os.environ):
                                os.environ[k] = v
        except Exception:
            pass

_load_env()

API_KEY = os.environ.get('GEMINI_API_KEY')
API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"

class GeminiUnavailable(RuntimeError):
    pass

def generate_roadmap(goal: str, skills: List[str]) -> Dict:
    if not API_KEY:
        raise GeminiUnavailable("GEMINI_API_KEY not set")
    prompt = (
        "You are a career mentor. Given a student's free-text goal and current skills, "
        "create a concise, phased learning roadmap. Return JSON ONLY with: phases: [ {name, description, start_weeks_offset, duration_weeks, resources: [ {type, name, duration_weeks, difficulty} ] } ].\n\n"
        f"Goal: {goal}\nSkills: {', '.join(skills) or 'none'}\n"
        "Phases should be 4-6 with actionable resources."
    )
    body = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }
    req = urllib.request.Request(f"{API_URL}?key={API_KEY}", data=json.dumps(body).encode('utf-8'), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    # Try to parse JSON from model output
    try:
        text = data['candidates'][0]['content']['parts'][0]['text']
        parsed = json.loads(text)
        return parsed
    except Exception:
        # Fallback trivial structure so caller can continue
        return {"phases": []}
