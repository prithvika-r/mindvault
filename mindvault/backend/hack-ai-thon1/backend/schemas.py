from typing import Optional, List, Any, Dict
from pydantic import BaseModel
from datetime import date

class UploadResponse(BaseModel):
    id: int
    student_name: str
    filename: Optional[str]
    date: str
    verification_status: str
    attendance_status: str

class VerifyRequest(BaseModel):
    record_id: int

class AttendanceRequest(BaseModel):
    student_name: str
    status: str  # present|absent|excused
    date: Optional[date] = None

class SummaryItem(BaseModel):
    id: int
    student_name: str
    filename: Optional[str]
    date: str
    verification_status: str
    attendance_status: str
    extracted_skills: Optional[Any]

class SummaryResponse(BaseModel):
    totals: Dict[str, int]
    items: List[SummaryItem]

class VerifyCallback(BaseModel):
    correlation_id: int
    status: str
    reason: Optional[str] = None

class AICallback(BaseModel):
    correlation_id: int
    extracted_skills: Optional[Any] = None
    score: Optional[float] = None
    tags: Optional[List[str]] = None
    source: Optional[str] = None