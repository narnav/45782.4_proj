from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.cart_service import (
    get_or_create_active_cart_id,
    add_item_to_cart,
    get_my_cart,
    set_item_quantity,
    remove_item_from_cart,
)

cart_bp = Blueprint("cart", __name__)

@cart_bp.route("/cart", methods=["GET"])
@jwt_required()
def my_cart_route():
    user_id = get_jwt_identity()
    data = get_my_cart(user_id)
    return jsonify(data), 200


@cart_bp.route("/cart/items", methods=["POST"])
@jwt_required()
def add_to_cart_route():
    user_id = get_jwt_identity()
    body = request.get_json() or {}

    product_id = body.get("product_id")
    quantity = body.get("quantity", 1)

    if not product_id:
        return jsonify({"message": "product_id is required"}), 400

    try:
        quantity = int(quantity)
    except:
        return jsonify({"message": "quantity must be a number"}), 400

    if quantity <= 0:
        return jsonify({"message": "quantity must be > 0"}), 400

    cart_id = get_or_create_active_cart_id(user_id)
    add_item_to_cart(cart_id, product_id, quantity)

    data = get_my_cart(user_id)
    return jsonify(data), 200


@cart_bp.route("/cart/items/<string:product_id>", methods=["PATCH"])
@jwt_required()
def set_quantity_route(product_id):
    user_id = get_jwt_identity()
    body = request.get_json() or {}
    quantity = body.get("quantity")

    if quantity is None:
        return jsonify({"message": "quantity is required"}), 400

    try:
        quantity = int(quantity)
    except:
        return jsonify({"message": "quantity must be a number"}), 400

    if quantity <= 0:
        return jsonify({"message": "quantity must be > 0"}), 400

    cart_id = get_or_create_active_cart_id(user_id)
    set_item_quantity(cart_id, product_id, quantity)

    data = get_my_cart(user_id)
    return jsonify(data), 200


@cart_bp.route("/cart/items/<string:product_id>", methods=["DELETE"])
@jwt_required()
def remove_item_route(product_id):
    user_id = get_jwt_identity()
    cart_id = get_or_create_active_cart_id(user_id)
    remove_item_from_cart(cart_id, product_id)

    data = get_my_cart(user_id)
    return jsonify(data), 200
