
import os

from database import SessionLocal
from models import Role, User
from security import hash_password


def create_admin():
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")
    name = os.getenv("ADMIN_NAME", "Admin")

    if not email or not password:
        raise ValueError("Admin credentials are not configured")

    db = SessionLocal()

    try:
        admin_role = db.query(Role).filter(Role.name == "admin").first()

        if not admin_role:
            admin_role = Role(name="admin")
            db.add(admin_role)
            db.flush()

        existing_admin = db.query(User).filter(User.email == email).first()

        if existing_admin:
            existing_admin.name = name
            existing_admin.role_id = admin_role.id
            db.commit()
            print("Admin already exists; profile and role verified")
            return

        admin = User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role_id=admin_role.id,
            is_active=True,
        )

        db.add(admin)
        db.commit()
        print("Admin created successfully")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
