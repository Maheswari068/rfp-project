
from fastapi import FastAPI, HTTPException, status,Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from database import Base, engine, SessionLocal
from models import User
from security import verify_password, create_access_token, decode_access_token
 
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/login")
def login(credentials: LoginRequest):
    db: Session = SessionLocal()

    try:
        user = (
            db.query(User)
            .filter(User.email == credentials.email)
            .first()
        )

        if not user or not verify_password(
            credentials.password, user.hashed_password
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is inactive",
            )

        token = create_access_token(user.email)

        return {
            "access_token": token,
            "token_type": "bearer",
        }

    finally:
        db.close()


security_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
):
    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        email = payload.get("sub")

        if not email:
            raise InvalidTokenError("Invalid token")

    except InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    db = SessionLocal()

    try:
        user = db.query(User).filter(User.email == email).first()

        if not user or not user.is_active:
            raise HTTPException(
                status_code=401,
                detail="User not authenticated",
            )

        return user

    finally:
        db.close()


@app.get("/me")
def get_profile(current_user: User = Depends(get_current_user)):
    return {
        "email": current_user.email,
        "is_active": current_user.is_active,
    }
