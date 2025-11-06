import os
from typing import List
from dotenv import load_dotenv

load_dotenv()

class Settings:
    DB_URL: str = os.getenv("DB_URL", "sqlite:///backend/db.sqlite3")
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "./uploads")
    VAULT_DIR: str = os.getenv("VAULT_DIR", "./vault")
    MEMBER2_VERIFY_URL: str = os.getenv("MEMBER2_VERIFY_URL", "http://localhost:9002/verify")
    MEMBER3_SKILLS_URL: str = os.getenv("MEMBER3_SKILLS_URL", "http://localhost:9003/extract")
    MEMBER4_SCORE_URL: str = os.getenv("MEMBER4_SCORE_URL", "http://localhost:9004/analyze")
    BACKEND_PUBLIC_BASE_URL: str = os.getenv("BACKEND_PUBLIC_BASE_URL", "http://localhost:8000")
    CORS_ORIGINS: List[str] = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",")]
    JWT_SECRET: str = os.getenv("JWT_SECRET", "change-me")
    JWT_ALGO: str = os.getenv("JWT_ALGO", "HS256")
    JWT_EXPIRE_MIN: int = int(os.getenv("JWT_EXPIRE_MIN", "60"))

settings = Settings()
