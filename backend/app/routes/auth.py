from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    set_access_cookies,
    unset_jwt_cookies,
    jwt_required,
    get_jwt_identity,
)
from app.services.auth_service import register_user, login_user
from app.services.users_service import get_user_by_id

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    result, status = register_user(data)
    return jsonify(result), status


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    result, status = login_user(data)

    if status != 200:
        return jsonify(result), status

    token = result.get("token")
    user = result.get("user")

    resp = jsonify({
        "message": "logged_in",
        "user": user
    })

    set_access_cookies(resp, token)
    return resp, 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = get_user_by_id(user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify({"user": user}), 200


@auth_bp.route("/logout", methods=["POST"])
def logout():
    resp = jsonify({"message": "logged_out"})
    unset_jwt_cookies(resp)
    return resp, 200
