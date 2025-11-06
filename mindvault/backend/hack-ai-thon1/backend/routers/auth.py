from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlmodel import Session, select
from datetime import timedelta
from ..db import get_session
from ..models import User
from ..security import hash_password, verify_password, create_access_token, role_required

router = APIRouter(prefix="/auth", tags=["auth"])

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str = "student"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup")
def signup(body: SignupRequest, session: Session = Depends(get_session)):
    if session.exec(select(User).where(User.email == body.email)).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        role=body.role,
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return {"id": user.id, "email": user.email, "role": user.role}

def _perform_login(body: LoginRequest, session: Session, enforce_role: str | None = None):
    user = session.exec(select(User).where(User.email == body.email)).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if enforce_role and user.role != enforce_role:
        raise HTTPException(status_code=403, detail="Forbidden: wrong role")
    first_login = False
    if getattr(user, "is_first_login", False):
        first_login = True
        user.is_first_login = False
        session.add(user)
        session.commit()
        session.refresh(user)
    token = create_access_token(subject=user.email, role=user.role, expires_delta=timedelta(hours=2))
    return {"access_token": token, "token_type": "bearer", "role": user.role, "first_login": first_login}

@router.post("/login")
def login(body: LoginRequest, session: Session = Depends(get_session)):
    return _perform_login(body, session)

@router.post("/login/student")
def login_student(body: LoginRequest, session: Session = Depends(get_session)):
    return _perform_login(body, session, enforce_role="student")

@router.post("/login/mentor")
def login_mentor(body: LoginRequest, session: Session = Depends(get_session)):
    return _perform_login(body, session, enforce_role="mentor")

@router.get("/whoami")
def whoami(claims = Depends(role_required(["student", "mentor", "admin"]))):
    return {"email": claims.sub, "role": claims.role}
