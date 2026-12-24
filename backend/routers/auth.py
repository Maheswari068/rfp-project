¯ˇ¯¯
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session, joinedload

from database import SessionLocal
from models import User
from security import verify_password, create_access_token
from dependencies import get_current_user, require_admin


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/login")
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
                detail="Invalid email or password.",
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


# Protected authentication endpoints
protected_router = APIRouter(
    prefix="/auth",
    dependencies=[Depends(require_admin)],
)


@protected_router.post("/logout")
def logout():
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


router.include_router(protected_router)
