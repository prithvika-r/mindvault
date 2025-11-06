from typing import Optional, Dict, Any
from datetime import datetime, date
from sqlmodel import SQLModel, Field

class Record(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    student_name: str = Field(index=True)
    filename: Optional[str] = None
    file_path: Optional[str] = None
    date: datetime = Field(default_factory=datetime.utcnow, index=True)
    verification_status: str = Field(default="pending")  # pending|valid|invalid|error
    attendance_status: str = Field(default="unknown")  # present|absent|excused|unknown
    extracted_skills: Optional[str] = None  # JSON string to keep simple

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    role: str = Field(default="student")  # student|mentor|admin
    full_name: Optional[str] = None
    is_first_login: bool = Field(default=True)

class Event(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None
    class_group: Optional[str] = None

class AttendanceLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    student_name: str = Field(index=True)
    log_date: date = Field(default_factory=lambda: datetime.utcnow().date())
    status: str = Field(default="unknown")  # present|absent|excused|on_duty|unknown
    record_id: Optional[int] = Field(default=None)
    event_id: Optional[int] = Field(default=None)
