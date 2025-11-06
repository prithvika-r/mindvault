from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session
from ..db import get_session
from ..models import Record
from ..schemas import UploadResponse
from ..services.storage import save_upload
from ..services.ai_pipeline import trigger_skills_extraction
from ..services.verification import trigger_verification
from ..security import role_required

router = APIRouter()

@router.post("/upload", response_model=UploadResponse, dependencies=[Depends(role_required(["student"]))])
async def upload_certificate(
    background: BackgroundTasks,
    file: UploadFile = File(...),
    student_name: str = Form(...),
    session: Session = Depends(get_session),
):
    try:
        saved = await save_upload(file, student_name)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    record = Record(
        student_name=student_name,
        filename=saved["filename"],
        file_path=saved["file_path"],
        verification_status="pending",
        attendance_status="unknown",
    )
    session.add(record)
    session.commit()
    session.refresh(record)

    background.add_task(trigger_verification, record.id, record.file_path)
    background.add_task(trigger_skills_extraction, record.id, record.file_path)

    return UploadResponse(
        id=record.id,
        student_name=record.student_name,
        filename=record.filename,
        date=record.date.isoformat(),
        verification_status=record.verification_status,
        attendance_status=record.attendance_status,
    )
