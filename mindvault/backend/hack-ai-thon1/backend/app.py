from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from .config import settings
from .db import init_db
from .utils.logging import setup_logging
from .routers import upload, verify, attendance, summary, callbacks, auth, calendar, analytics
app = FastAPI(title="Hack-AI-thon Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    setup_logging()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.VAULT_DIR, exist_ok=True)
    init_db()

app.include_router(upload.router, prefix="", tags=["upload"])  # /upload
app.include_router(verify.router, prefix="", tags=["verify"])  # /verify
app.include_router(attendance.router, prefix="", tags=["attendance"])  # /attendance
app.include_router(summary.router, prefix="", tags=["summary"])  # /summary
app.include_router(callbacks.router, prefix="/callbacks", tags=["callbacks"])  # /callbacks/*
app.include_router(auth.router)
app.include_router(calendar.router)
app.include_router(analytics.router)

@app.get("/health")
def health():
    return {"status": "ok"}

