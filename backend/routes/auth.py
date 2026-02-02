from flask import Blueprint, request, jsonify
#from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token, jwt_required#, get_jwt
from marshmallow import ValidationError
 
from models import db, User
from schemas import RegisterSchema, LoginSchema, UpdateProfileSchema, UserBasicSchema
from utils.jwt import current_user
#from flask_limiter import Limiter
#from flask_limiter.util import get_remote_address
 
from extensions import bcrypt, limiter
 
#bcrypt = Bcrypt()
auth_bp = Blueprint("auth", __name__)
 
register_schema = RegisterSchema()
login_schema = LoginSchema()
update_profile_schema = UpdateProfileSchema()
user_basic_schema = UserBasicSchema()
 
# limiter will be initialized in app and attached
def get_limiter():
    from flask import current_app
    return current_app.extensions["limiter"]
 
@auth_bp.route("/register", methods=["POST"])
@limiter.limit("10 per hour")
def register():
#    limiter = get_limiter()
#    limiter.limit("10 per hour")(lambda: None)()  # enforce per-call rate
    try:
        data = register_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"message": "Email already registered"}), 400
    pw_hash = bcrypt.generate_password_hash(data["password"]).decode("utf-8")
    user = User(
        name=data["name"],
        email=data["email"],
        password_hash=pw_hash,
        address=data.get("address"),
        balance=0.0,
        role="user",
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({"message": "Registered successfully"}), 201
 
@auth_bp.route("/login", methods=["POST"])
@limiter.limit("5 per minute")
def login():
#    limiter = get_limiter()
#    limiter.limit("5 per minute")(lambda: None)()
    try:
        data = login_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    user = User.query.filter_by(email=data["email"]).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, data["password"]):
        return jsonify({"message": "Invalid credentials"}), 401
    additional_claims = {
        "role": user.role,
        "name": user.name,
        "email": user.email,
        "address": user.address,
        "balance": user.balance,
    }
    token = create_access_token(identity=str(user.id), additional_claims=additional_claims)
    return jsonify({"access_token": token, "user": user_basic_schema.dump(user)}), 200
 
@auth_bp.route("/profile", methods=["PATCH"])
@jwt_required()
def update_profile():
    try:
        data = update_profile_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    user = current_user()
    if not user:
        return jsonify({"message": "User not found"}), 404
    if "name" in data:
        user.name = data["name"]
    if "address" in data:
        user.address = data["address"]
    db.session.commit()
    # update claims not necessary; client should rely on returned user object
    return jsonify({"user": user_basic_schema.dump(user)}), 200
