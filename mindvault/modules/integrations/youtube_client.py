"""
YouTube Data API helper for MindVault.
- Reads YOUTUBE_API_KEY from environment or backend .env (project root) without external deps.
- Provides a safe search function with graceful fallbacks when the key is missing.
"""
from typing import List, Dict
import os
import json
import urllib.parse
import urllib.request

# Minimal .env loader (no external dependencies)
_DEF_ENV_FILENAMES = [
    os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env'),  # project root
]

def _load_env_if_needed():
    if os.environ.get('YOUTUBE_API_KEY'):
        return
    for path in _DEF_ENV_FILENAMES:
        try:
            if os.path.exists(path):
                with open(path, 'r', encoding='utf-8') as f:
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
            # Ignore env load errors silently; we will fallback at runtime
            pass

_load_env_if_needed()

API_ENDPOINT = 'https://www.googleapis.com/youtube/v3/search'

def search_videos(query: str, max_results: int = 3) -> List[Dict]:
    """
    Search YouTube for videos matching the given query.
    Returns list of dicts: {title, url, channel, publishedAt}
    """
    api_key = os.environ.get('YOUTUBE_API_KEY')
    if not api_key:
        return []

    params = {
        'part': 'snippet',
        'q': query,
        'type': 'video',
        'maxResults': max(1, min(max_results, 10)),
        'key': api_key,
        'safeSearch': 'moderate',
    }

    url = f"{API_ENDPOINT}?{urllib.parse.urlencode(params)}"
    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        items = data.get('items', [])
        results: List[Dict] = []
        for it in items:
            vid = it.get('id', {}).get('videoId')
            sn = it.get('snippet', {})
            if not vid:
                continue
            results.append({
                'title': sn.get('title'),
                'url': f'https://www.youtube.com/watch?v={vid}',
                'channel': sn.get('channelTitle'),
                'publishedAt': sn.get('publishedAt'),
            })
        return results
    except Exception:
        return []
