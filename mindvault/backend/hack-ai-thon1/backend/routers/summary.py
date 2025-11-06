from fastapi import APIRouter, Depends, Response
from sqlmodel import Session, select
from typing import Optional
import json
import io
import pandas as pd
from ..db import get_session
from ..models import Record
from ..schemas import SummaryItem, SummaryResponse

router = APIRouter()

@router.get("/summary", response_model=SummaryResponse)
def summary(
    session: Session = Depends(get_session),
    student_name: Optional[str] = None,
    export: Optional[str] = None,
):
    query = select(Record)
    if student_name:
        query = query.where(Record.student_name == student_name)
    rows = session.exec(query).all()

    items = []
    for r in rows:
        try:
            skills = json.loads(r.extracted_skills) if r.extracted_skills else None
        except Exception:
            skills = r.extracted_skills
        items.append(
            SummaryItem(
                id=r.id,
                student_name=r.student_name,
                filename=r.filename,
                date=r.date.isoformat(),
                verification_status=r.verification_status,
                attendance_status=r.attendance_status,
                extracted_skills=skills,
            )
        )

    totals = {
        "records": len(items),
        "valid": sum(1 for i in items if i.verification_status == "valid"),
        "invalid": sum(1 for i in items if i.verification_status == "invalid"),
        "pending": sum(1 for i in items if i.verification_status == "pending"),
        "present": sum(1 for i in items if i.attendance_status == "present"),
        "absent": sum(1 for i in items if i.attendance_status == "absent"),
    }

    if export == "csv":
        df = pd.DataFrame([
            {
                "id": i.id,
                "student_name": i.student_name,
                "filename": i.filename,
                "date": i.date,
                "verification_status": i.verification_status,
                "attendance_status": i.attendance_status,
                "extracted_skills": json.dumps(i.extracted_skills) if i.extracted_skills else None,
            }
            for i in items
        ])
        buf = io.StringIO()
        df.to_csv(buf, index=False)
        return Response(content=buf.getvalue(), media_type="text/csv")

    return SummaryResponse(totals=totals, items=items)
