from flask import Blueprint, jsonify
from app.services.users_service import get_users, delete_user

users_bp = Blueprint("users", __name__)

@users_bp.route("/users", methods=["GET"])
def users():
    users_list = get_users()
    return jsonify(users_list)

@users_bp.route("/users/<string:user_id>", methods=["DELETE"])
def delete_user_route(user_id):
    delete_user(user_id)
    return jsonify({"message": "User deleted"}), 200