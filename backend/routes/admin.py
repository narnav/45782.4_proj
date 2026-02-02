from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from models import db, User, Order
from schemas import UserBasicSchema
from utils.jwt import admin_required
 
admin_bp = Blueprint("admin", __name__)
user_basic_schema = UserBasicSchema()
users_basic_schema = UserBasicSchema(many=True)
 
class AdminUserUpdateSchema(UserBasicSchema):
    # Allow updates for name, address, balance, role
    name = user_basic_schema.fields["name"]
    address = user_basic_schema.fields["address"]
    balance = user_basic_schema.fields["balance"]
    role = user_basic_schema.fields["role"]
 
admin_user_update_schema = AdminUserUpdateSchema()
 
@admin_bp.route("/users", methods=["GET"])
@jwt_required()
@admin_required
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify(users_basic_schema.dump(users)), 200
 
@admin_bp.route("/users/<int:user_id>", methods=["PATCH"])
@jwt_required()
@admin_required
def edit_user(user_id):
    try:
        data = admin_user_update_schema.load(request.json or {}, partial=True)
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404
    # Only allow certain fields
    for field in ["name", "address", "balance", "role"]:
        if field in data:
            setattr(user, field, data[field])
    db.session.commit()
    return jsonify(user_basic_schema.dump(user)), 200
 
@admin_bp.route("/orders/<int:order_id>", methods=["PATCH"])
@jwt_required()
@admin_required
def cancel_order(order_id):
    data = request.json or {}
    status = data.get("status")
    if status != "cancelled":
        return jsonify({"message": "Only cancellation to 'cancelled' allowed"}), 400
    order = db.session.get(Order, order_id)
    if not order:
        return jsonify({"message": "Order not found"}), 404
    if order.status != "completed":
        return jsonify({"message": "Only completed orders can be cancelled"}), 400
    order.status = "cancelled"
    db.session.commit()
    return jsonify({"message": "Order cancelled"}), 200
