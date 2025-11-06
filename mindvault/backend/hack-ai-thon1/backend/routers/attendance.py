from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from datetime import date as date_cls, datetime
from ..db import get_session
from ..models import Record
from ..schemas import AttendanceRequest
from ..security import role_required

router = APIRouter()

@router.post("/attendance", dependencies=[Depends(role_required(["mentor","admin"]))])
def update_attendance(req: AttendanceRequest, session: Session = Depends(get_session)):
    if req.status not in {"present", "absent", "excused", "on_duty"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    target_date = req.date or date_cls.today()

    stmt = (
        select(Record)
        .where(Record.student_name == req.student_name)
        .order_by(Record.date.desc())
    )
    record = session.exec(stmt).first()

    if not record:
        record = Record(
            student_name=req.student_name,
            filename=None,
            file_path=None,
            attendance_status=req.status,
        )
        session.add(record)
    else:
        record.attendance_status = req.status
        session.add(record)

    session.commit()
    session.refresh(record)

    return {
        "student_name": req.student_name,
        "date": target_date.isoformat(),
        "attendance_status": record.attendance_status,
    }
