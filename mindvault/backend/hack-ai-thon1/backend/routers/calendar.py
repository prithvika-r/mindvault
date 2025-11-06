from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import date
from sqlmodel import Session, select
from ..db import get_session
from ..models import Event, AttendanceLog
from ..security import role_required

router = APIRouter(prefix="/calendar", tags=["calendar"])

class EventIn(BaseModel):
    title: str
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None
    class_group: Optional[str] = None

@router.post("/", dependencies=[Depends(role_required(["mentor","admin"]))])
def create_event(body: EventIn, session: Session = Depends(get_session)):
    ev = Event(**body.model_dump())
    session.add(ev)
    session.commit()
    session.refresh(ev)
    return ev

@router.get("/", response_model=List[EventIn])
def list_events(session: Session = Depends(get_session)):
    return session.exec(select(Event)).all()

@router.delete("/{event_id}", dependencies=[Depends(role_required(["admin"]))])
def delete_event(event_id: int, session: Session = Depends(get_session)):
    ev = session.get(Event, event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    session.delete(ev)
    session.commit()
    return {"ok": True}

class ParticipationIn(BaseModel):
    student_name: str
    date: date

@router.post("/{event_id}/participate", dependencies=[Depends(role_required(["mentor","admin"]))])
def mark_participation(event_id: int, body: ParticipationIn, session: Session = Depends(get_session)):
    ev = session.get(Event, event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    log = AttendanceLog(student_name=body.student_name, log_date=body.date, status="on_duty", event_id=event_id)
    session.add(log)
    session.commit()
    session.refresh(log)
    return {"id": log.id, "student_name": log.student_name, "status": log.status, "date": log.log_date.isoformat()}
