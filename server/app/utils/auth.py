from functools import wraps
from datetime import datetime, timedelta, timezone
from uuid import UUID

import jwt
from flask import current_app, jsonify, request

from app.models import User


def generate_token(user):
    payload = {
        "sub": str(user.id),
        "role": user.role,
        "exp": datetime.now(timezone.utc)
        + timedelta(seconds=current_app.config["JWT_EXPIRES"]),
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def decode_token(token):
    try:
        return jwt.decode(token, current_app.config["SECRET_KEY"], algorithms=["HS256"])
    except jwt.PyJWTError:
        return None


def get_current_user():
    token = request.cookies.get("access_token")
    if not token:
        return None
    payload = decode_token(token)
    if not payload:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    try:
        user_uuid = UUID(user_id)
    except Exception:
        return None
    return User.query.get(user_uuid)


def unauthorized():
    return jsonify({"error": "Unauthorized"}), 401


def forbidden():
    return jsonify({"error": "Forbidden"}), 403


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return unauthorized()
        return fn(user, *args, **kwargs)

    return wrapper


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return unauthorized()
        if user.role != "admin":
            return forbidden()
        return fn(user, *args, **kwargs)

    return wrapper
