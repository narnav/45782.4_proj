from app.db import db
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token
from bson import ObjectId

bcrypt = Bcrypt()

def register_user(data):
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not full_name or not email or not password:
        return {"message": "full_name, email, password are required"}, 400

    exists = db.users.find_one({"email": email})
    if exists:
        return {"message": "Email already exists"}, 409

    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    user_doc = {
        "full_name": full_name,
        "email": email,
        "password": password_hash,
        "role": "admin",
        "is_active": True
    }

    res = db.users.insert_one(user_doc)
    user_id = str(res.inserted_id)

    token = create_access_token(identity=user_id, additional_claims={
        "email": email,
        "role": "customer"
    })

    return {
        "message": "registered",
        "token": token,
        "user": {
            "id": user_id,
            "full_name": full_name,
            "email": email,
            "role": "customer"
        }
    }, 201


def login_user(data):
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return {"message": "email and password are required"}, 400

    user = db.users.find_one({"email": email})
    if not user:
        return {"message": "Invalid email or password"}, 401

    if not user.get("is_active", True):
        return {"message": "User is inactive"}, 403

    if not bcrypt.check_password_hash(user["password"], password):
        return {"message": "Invalid email or password"}, 401

    user_id = str(user["_id"])

    token = create_access_token(
        identity=user_id,
        additional_claims={
            "email": user["email"],
            "role": user["role"]
        }
    )

    return {
        "message": "logged_in",
        "token": token,
        "user": {
            "id": user_id,
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"]
        }
    }, 200
