import os
import shutil
import uuid
from fastapi import UploadFile
from ..config import settings

ALLOWED_EXT = {".pdf", ".png", ".jpg", ".jpeg"}
MAX_SIZE_MB = 25

async def save_upload(file: UploadFile, student_name: str):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXT:
        raise ValueError("Unsupported file type")

    unique_name = f"{uuid.uuid4().hex}{ext}"
    upload_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    size = 0
    with open(upload_path, "wb") as out:
        while True:
            chunk = await file.read(1024 * 1024)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_SIZE_MB * 1024 * 1024:
                out.close()
                os.remove(upload_path)
                raise ValueError("File too large")
            out.write(chunk)

    student_dir = os.path.join(settings.VAULT_DIR, sanitize(student_name))
    os.makedirs(student_dir, exist_ok=True)
    vault_copy_path = os.path.join(student_dir, unique_name)
    shutil.copy2(upload_path, vault_copy_path)

    return {
        "filename": unique_name,
        "file_path": os.path.abspath(upload_path),
        "student_vault_path": os.path.abspath(vault_copy_path),
    }

def sanitize(name: str) -> str:
    return "".join(c for c in name if c.isalnum() or c in ("_","-")) or "student"
