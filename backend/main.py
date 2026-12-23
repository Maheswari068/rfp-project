
from fastapi import (
    FastAPI,
    HTTPException,
    status,
    Depends,
    APIRouter,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session, joinedload
from jwt.exceptions import InvalidTokenError

from database import SessionLocal
from models import User
from security import verify_password, create_access_token, decode_access_token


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


security_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security_scheme),
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_access_token(credentials.credentials)
        email = payload.get("sub")

        if not email:
            raise InvalidTokenError("Missing subject")

    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    db: Session = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.role))
            .filter(User.email == email)
            .first()
        )

        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not authenticated",
            )

        return user

    finally:
        db.close()


def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role.name != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    return current_user

@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/auth/login")
def login(credentials: LoginRequest):
    db: Session = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.role))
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


# All authenticated application endpoints go inside this router.
protected_router = APIRouter(
    prefix="/auth",
    dependencies=[Depends(get_current_user)],
)


@protected_router.post("/logout")
def logout():
    # Client must discard its stored access token.
    return {"message": "Logged out successfully"}


@protected_router.get("/me")
def get_profile(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role.name,
        "is_active": current_user.is_active,
    }


app.include_router(protected_router)
