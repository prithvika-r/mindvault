from fastapi import APIRouter, Depends
from sqlmodel import Session, select
import json
from datetime import datetime
from ..db import get_session
from ..models import Record, Event, AttendanceLog
from ..schemas import VerifyCallback, AICallback
from ..services.ai_pipeline import trigger_scoring

router = APIRouter()

@router.post("/verify")
def verify_callback(body: VerifyCallback, session: Session = Depends(get_session)):
    rec = session.get(Record, body.correlation_id)
    if not rec:
        return {"ok": True}  # ignore unknown
    rec.verification_status = body.status
    session.add(rec)
    session.commit()

    # Auto on-duty if valid and event_date present in extracted_skills
    if body.status == "valid" and rec.extracted_skills:
        try:
            data = json.loads(rec.extracted_skills)
            event_date_str = data.get("event_date")
            if event_date_str:
                d = datetime.fromisoformat(event_date_str).date()
                ev = session.exec(
                    select(Event).where(
                        (Event.start_date <= d) &
                        ((Event.end_date == None) | (Event.end_date >= d))
                    )
                ).first()
                if ev:
                    log = AttendanceLog(student_name=rec.student_name, log_date=d, status="on_duty", record_id=rec.id, event_id=ev.id)
                    session.add(log)
                    session.commit()
        except Exception:
            pass

    return {"ok": True}

@router.post("/ai")
async def ai_callback(body: AICallback, session: Session = Depends(get_session)):
    rec = session.get(Record, body.correlation_id)
    if not rec:
        return {"ok": True}

    combined = {}
    try:
        if rec.extracted_skills:
            combined = json.loads(rec.extracted_skills)
    except Exception:
        combined = {"raw": rec.extracted_skills}

    if body.extracted_skills is not None:
        combined["skills"] = body.extracted_skills
    if body.score is not None:
        combined["score"] = body.score
    if body.tags is not None:
        combined["tags"] = body.tags
    if body.source is not None:
        combined.setdefault("sources", []).append(body.source)

    rec.extracted_skills = json.dumps(combined)
    session.add(rec)
    session.commit()

    if "skills" in combined and "score" not in combined:
        await trigger_scoring(rec.id, combined["skills"])  # trigger next step

    # Auto on-duty if verification is valid and event_date is present
    try:
        if rec.verification_status == "valid" and "event_date" in combined:
            d = datetime.fromisoformat(combined["event_date"]).date()
            ev = session.exec(
                select(Event).where(
                    (Event.start_date <= d) &
                    ((Event.end_date == None) | (Event.end_date >= d))
                )
            ).first()
            if ev:
                exists = session.exec(select(AttendanceLog).where(
                    (AttendanceLog.student_name == rec.student_name) &
                    (AttendanceLog.log_date == d) &
                    (AttendanceLog.event_id == ev.id)
                )).first()
                if not exists:
                    log = AttendanceLog(student_name=rec.student_name, log_date=d, status="on_duty", record_id=rec.id, event_id=ev.id)
                    session.add(log)
                    session.commit()
    except Exception:
        pass

    return {"ok": True}
