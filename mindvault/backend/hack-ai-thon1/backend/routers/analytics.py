from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import Optional
from datetime import date
from ..db import get_session
from ..models import Record, AttendanceLog
from ..security import role_required

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/overview", dependencies=[Depends(role_required(["mentor","admin"]))])
def overview(
    session: Session = Depends(get_session),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    student_name: Optional[str] = None,
):
    q_rec = select(Record)
    if student_name:
        q_rec = q_rec.where(Record.student_name == student_name)
    recs = session.exec(q_rec).all()

    q_att = select(AttendanceLog)
    if student_name:
        q_att = q_att.where(AttendanceLog.student_name == student_name)
    logs = session.exec(q_att).all()

    def in_range(d):
        if not date_from and not date_to:
            return True
        dd = d.date() if hasattr(d, "date") else d
        if date_from and dd < date_from:
            return False
        if date_to and dd > date_to:
            return False
        return True

    recs = [r for r in recs if in_range(r.date)]
    logs = [l for l in logs if in_range(l.date)]

    return {
        "records": len(recs),
        "verification": {
            "valid": sum(1 for r in recs if r.verification_status == "valid"),
            "invalid": sum(1 for r in recs if r.verification_status == "invalid"),
            "pending": sum(1 for r in recs if r.verification_status == "pending"),
        },
        "attendance": {
            "present": sum(1 for l in logs if l.status == "present"),
            "absent": sum(1 for l in logs if l.status == "absent"),
            "excused": sum(1 for l in logs if l.status == "excused"),
            "on_duty": sum(1 for l in logs if l.status == "on_duty"),
        },
    }
