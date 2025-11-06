"""
LinkedIn publish helper for MindVault.
- Requires LINKEDIN_ACCESS_TOKEN (User or Organization) and LINKEDIN_AUTHOR_URN in environment.
  Example: LINKEDIN_AUTHOR_URN="urn:li:person:XXXXXXXX" or "urn:li:organization:YYYYYYYY"
- Provides publish_post(text, link) to create a UGC post.
"""
from typing import Optional, Dict
import os
import json
import urllib.request

_DEF_ENV_FILES = [
    os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env'),
]

def _load_env():
    # naive .env loader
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

API_URL = "https://api.linkedin.com/v2/ugcPosts"

class LinkedInUnavailable(RuntimeError):
    pass

def publish_post(text: str, link: Optional[str] = None) -> Dict:
    access_token = os.environ.get('LINKEDIN_ACCESS_TOKEN')
    author_urn = os.environ.get('LINKEDIN_AUTHOR_URN')
    if not access_token or not author_urn:
        raise LinkedInUnavailable("LINKEDIN_ACCESS_TOKEN or LINKEDIN_AUTHOR_URN missing")

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
    }

    body = {
        "author": author_urn,
        "lifecycleState": "PUBLISHED",
        "specificContent": {
            "com.linkedin.ugc.ShareContent": {
                "shareCommentary": {"text": text[:1200]},
                "shareMediaCategory": "NONE",
            }
        },
        "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"}
    }

    if link:
        body["specificContent"]["com.linkedin.ugc.ShareContent"]["shareMediaCategory"] = "ARTICLE"
        body["specificContent"]["com.linkedin.ugc.ShareContent"]["media"] = [{
            "status": "READY",
            "originalUrl": link,
            "title": {"text": "Portfolio"}
        }]

    req = urllib.request.Request(API_URL, data=json.dumps(body).encode('utf-8'), headers=headers)
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    return data
