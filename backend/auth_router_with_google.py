import os
import secrets
from datetime import datetime, timedelta

import httpx
from fastapi import APIRouter, HTTPException
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel

from app.models.auth import LoginRequest, ResetPasswordModel
from app.database import users_collection
from app.utils.auth import (
    create_access_token,
    verify_password,
    get_password_hash,
)

ACCESS_TOKEN_EXPIRE_MINUTES = 720
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")

router = APIRouter(prefix="/auth", tags=["auth"])


class GoogleCodeExchangeRequest(BaseModel):
    code: str
    redirect_uri: str
    code_verifier: str


def _touch_last_login(user_id, provider: str = "password") -> None:
    try:
        users_collection.update_one(
            {"_id": user_id},
            {
                "$set": {
                    "last_login_at": datetime.utcnow(),
                    "last_active_provider": provider,
                }
            },
        )
    except Exception:
        # We never want telemetry failures to block login
        pass


def _issue_session(user: dict, provider: str = "password") -> dict:
    token_data = {
        "sub": str(user["_id"]),
        "email": user["email"],
        "first_name": user.get("first_name", ""),
        "last_name": user.get("last_name", ""),
    }

    access_token = create_access_token(
        data=token_data,
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    )

    _touch_last_login(user["_id"], provider)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "_id": str(user["_id"]),
        "email": user["email"],
        "firstName": user.get("first_name", ""),
        "lastName": user.get("last_name", ""),
        "contactNumber": user.get("contact", ""),
        "accountCreated": user.get("account_created", ""),
    }


def _normalize_secret(raw_secret: str | None) -> str:
    if not raw_secret:
        return ""
    return raw_secret.replace("-", "").replace(" ", "").lower()


@router.post("/login")
async def login_user(data: LoginRequest):
    user = users_collection.find_one({"email": data.email})
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not verify_password(data.password, user.get("password", "")):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    normalized_secret = _normalize_secret(data.secret_key)
    stored_secret = user.get("secret_key", "").lower()
    if normalized_secret != stored_secret:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return _issue_session(user, provider="password")


def _ensure_google_env():
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=500,
            detail="Google auth is not configured on the server",
        )


def _find_or_create_google_user(email: str, profile: dict) -> dict:
    user = users_collection.find_one({"email": email})
    if user:
        return user

    # Just-in-time create a local account for Google users
    synthetic_password = secrets.token_urlsafe(32)
    hashed_pw = get_password_hash(synthetic_password)
    now = datetime.utcnow()

    new_user = {
        "email": email,
        "first_name": profile.get("given_name", ""),
        "last_name": profile.get("family_name", ""),
        "contact": "",
        "password": hashed_pw,
        "secret_key": "",
        "account_created": now.isoformat(),
        "auth_provider": "google",
        "account_created_at": now,
        "last_login_at": now,
        "last_active_provider": "google",
    }

    insert_result = users_collection.insert_one(new_user)
    return users_collection.find_one({"_id": insert_result.inserted_id})


@router.post("/google/exchange")
async def exchange_google_code(data: GoogleCodeExchangeRequest):
    _ensure_google_env()

    token_endpoint = "https://oauth2.googleapis.com/token"
    payload = {
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "code": data.code,
        "redirect_uri": data.redirect_uri,
        "grant_type": "authorization_code",
        "code_verifier": data.code_verifier,
    }

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            token_response = await client.post(
                token_endpoint,
                data=payload,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to reach Google token endpoint: {exc}",
        ) from exc

    if token_response.status_code != 200:
        raise HTTPException(
            status_code=token_response.status_code,
            detail=f"Google token exchange failed: {token_response.text}",
        )

    token_payload = token_response.json()
    raw_id_token = token_payload.get("id_token")
    if not raw_id_token:
        raise HTTPException(
            status_code=502,
            detail="Google token response missing id_token",
        )

    try:
        verified = id_token.verify_oauth2_token(
            raw_id_token,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=401,
            detail=f"Unable to verify Google identity token: {exc}",
        ) from exc

    email = verified.get("email")
    if not email:
        raise HTTPException(
            status_code=400,
            detail="Google profile is missing an email address",
        )

    user = _find_or_create_google_user(email, verified)
    return _issue_session(user, provider="google")


@router.post("/google")
async def login_with_google(data: dict):
    """
    Backwards-compatible endpoint for existing ID-token clients.
    """
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=500,
            detail="Google authentication is not configured on the server",
        )

    id_token_str = data.get("id_token")
    if not id_token_str:
        raise HTTPException(
            status_code=400,
            detail="Missing id_token in request",
        )

    try:
        idinfo = id_token.verify_oauth2_token(
            id_token_str,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=401,
            detail=f"Invalid Google token: {exc}",
        ) from exc

    email = idinfo.get("email")
    if not email:
        raise HTTPException(
            status_code=400,
            detail="Google profile is missing an email address",
        )

    user = users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User account not found. Please contact administrator to create an account.",
        )

    return _issue_session(user, provider="google")


@router.post("/reset-password")
async def reset_password(data: ResetPasswordModel):
    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New password and confirmation do not match",
        )

    user = users_collection.find_one({"email": data.email})

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User account not found. Please check your email address.",
        )

    hashed_pw = get_password_hash(data.new_password)
    result = users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"password": hashed_pw, "auth_provider": "password"}},
    )

    if result.modified_count == 1:
        return {"message": "Password updated successfully"}

    raise HTTPException(
        status_code=400,
        detail="Password update failed. Please try again.",
    )
