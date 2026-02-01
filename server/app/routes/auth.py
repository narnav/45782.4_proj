import logging

from flask import jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from app import app, db
from app.models import User
from app.utils.auth import generate_token, get_current_user, require_auth

logger = logging.getLogger("supermarket.auth")


@app.post("/api/auth/register")
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 409
    user = User(email=email, password_hash=generate_password_hash(password))
    db.session.add(user)
    db.session.commit()
    logger.info("register email=%s ip=%s", email, request.remote_addr)
    return jsonify({"id": str(user.id), "email": user.email, "role": user.role}), 201


@app.post("/api/auth/login")
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        logger.warning("login_invalid email=%s ip=%s", email, request.remote_addr)
        return jsonify({"error": "Invalid credentials"}), 401
    token = generate_token(user)
    response = jsonify({"id": str(user.id), "email": user.email, "role": user.role})
    response.set_cookie("access_token", token, httponly=True)
    logger.info("login_success email=%s ip=%s", email, request.remote_addr)
    return response


@app.post("/api/auth/logout")
def logout():
    response = jsonify({"ok": True})
    response.delete_cookie("access_token")
    user = get_current_user()
    if user:
        logger.info("logout email=%s ip=%s", user.email, request.remote_addr)
    else:
        logger.info("logout anonymous ip=%s", request.remote_addr)
    return response


@app.get("/api/auth/me")
@require_auth
def me(user):
    return jsonify({"id": str(user.id), "email": user.email, "role": user.role})