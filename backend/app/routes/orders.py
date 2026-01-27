from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.orders_service import (
    checkout_create_order_from_cart,
    get_orders_by_user_with_items,
    get_orders,
    delete_order
)

orders_bp = Blueprint("orders", __name__)

@orders_bp.route("/orders", methods=["GET"])
@jwt_required()
def get_my_orders():
    user_id = get_jwt_identity()
    orders = get_orders_by_user_with_items(user_id)
    return jsonify(orders), 200

@orders_bp.route("/admin/orders", methods=["GET"])
@jwt_required()
def get_all_orders_admin():
    orders = get_orders()
    return jsonify(orders), 200

@orders_bp.route("/orders/checkout", methods=["POST"])
@jwt_required(optional=True)
def checkout_route():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    payment_method = data.get("payment_method", "card")
    currency = data.get("currency", "ILS")

    result, status = checkout_create_order_from_cart(
        user_id=user_id,
        payment_method=payment_method,
        currency=currency
    )
    return jsonify(result), status

@orders_bp.route("/orders/<string:order_id>", methods=["DELETE"])
@jwt_required()
def delete_order_route(order_id):
    user_id = get_jwt_identity()
    result = delete_order(order_id, user_id)
    return jsonify(result), 200