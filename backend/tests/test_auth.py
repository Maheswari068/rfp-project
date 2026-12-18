
import os
from fastapi.testclient import TestClient
from main import app
from database import SessionLocal
from models import User
import jwt
from datetime import datetime, timedelta, timezone
from security import SECRET_KEY, create_access_token

client = TestClient(app)

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@sedin.example")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")


def get_token():
    response = client.post(
        "/login",
        json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD,
        },
    )
    return response.json()["access_token"]


def test_login_success():
    response = client.post(
        "/login",
        json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD,
        },
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_login_wrong_password():
    response = client.post(
        "/login",
        json={
            "email": ADMIN_EMAIL,
            "password": "wrong-password",
        },
    )

    assert response.status_code == 401


def test_protected_endpoint_without_token():
    response = client.get("/me")

    assert response.status_code == 401


def test_protected_endpoint_with_valid_token():
    token = get_token()

    response = client.get(
        "/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["email"] == ADMIN_EMAIL


def test_protected_endpoint_with_invalid_token():
    response = client.get(
        "/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401

def test_login_inactive_user():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == ADMIN_EMAIL).first()
        original_status = user.is_active

        user.is_active = False
        db.commit()

        response = client.post(
            "/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
        )

        assert response.status_code == 403
        assert response.json()["detail"] == "Account is inactive"

        user.is_active = original_status
        db.commit()
    finally:
        db.close()

def test_token_without_subject():
    token = jwt.encode(
        {"exp": datetime.now(timezone.utc) + timedelta(minutes=5)},
        SECRET_KEY,
        algorithm="HS256",
    )

    response = client.get(
        "/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token"

def test_protected_endpoint_with_unknown_user():
    token = create_access_token("unknown@example.com")

    response = client.get(
        "/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "User not authenticated"