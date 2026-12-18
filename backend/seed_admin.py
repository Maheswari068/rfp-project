
import os

from database import SessionLocal
from models import User
from security import hash_password


def create_admin():
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")

    if not email or not password:
        raise ValueError("Admin credentials are not configured")

    db = SessionLocal()

    try:
        existing_admin = db.query(User).filter(User.email == email).first()

        if existing_admin:
            print("Admin already exists")
            return

        admin = User(
            email=email,
            hashed_password=hash_password(password),
            is_active=True,
        )

        db.add(admin)
        db.commit()

        print("Admin created successfully")

    finally:
        db.close()
