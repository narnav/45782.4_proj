from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from models import db, Product, CartItem, Order, OrderItem
from schemas import CartItemCreateSchema, CartItemUpdateSchema, OrderSchema
from utils.jwt import current_user
from sqlalchemy import select
 
cart_bp = Blueprint("cart", __name__)
cart_item_create_schema = CartItemCreateSchema()
cart_item_update_schema = CartItemUpdateSchema()
order_schema = OrderSchema()
 
def serialize_cart_item(item: CartItem):
    p = item.product
    return {
        "id": item.id,
        "product_id": item.product_id,
        "quantity": item.quantity,
        "product": {
            "id": p.id,
            "name": p.name,
            "price": p.price,
            "image_url": p.image_url,
            "stock_quantity": p.stock_quantity,
            "category_id": p.category_id,
        },
        "subtotal": round(p.price * item.quantity, 2),
    }
 
@cart_bp.route("/cart/items", methods=["POST"])
@jwt_required()
def add_cart_item():
    user = current_user()
    try:
        data = cart_item_create_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    product = db.session.get(Product, data["product_id"])
    if not product:
        return jsonify({"message": "Product not found"}), 404
    if data["quantity"] > product.stock_quantity:
        return jsonify({"message": "Insufficient stock"}), 400
    # If item exists for user, update quantity
    existing = CartItem.query.filter_by(user_id=user.id, product_id=product.id).first()
    if existing:
        new_qty = existing.quantity + data["quantity"]
        if new_qty > product.stock_quantity:
            return jsonify({"message": "Insufficient stock"}), 400
        existing.quantity = new_qty
        db.session.commit()
        return jsonify(serialize_cart_item(existing)), 200
    item = CartItem(user_id=user.id, product_id=product.id, quantity=data["quantity"])
    db.session.add(item)
    db.session.commit()
    return jsonify(serialize_cart_item(item)), 201
 
@cart_bp.route("/cart", methods=["GET"])
@jwt_required()
def get_cart():
    user = current_user()
    items = CartItem.query.filter_by(user_id=user.id).all()
    serialized = [serialize_cart_item(i) for i in items]
    total = round(sum(i["subtotal"] for i in serialized), 2)
    return jsonify({"items": serialized, "total": total}), 200
 
@cart_bp.route("/cart/items/<int:item_id>", methods=["PATCH"])
@jwt_required()
def update_cart_item(item_id):
    user = current_user()
    try:
        data = cart_item_update_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    item = CartItem.query.filter_by(id=item_id, user_id=user.id).first()
    if not item:
        return jsonify({"message": "Cart item not found"}), 404
    product = item.product
    if data["quantity"] > product.stock_quantity:
        return jsonify({"message": "Insufficient stock"}), 400
    item.quantity = data["quantity"]
    db.session.commit()
    return jsonify(serialize_cart_item(item)), 200
 
@cart_bp.route("/cart/items/<int:item_id>", methods=["DELETE"])
@jwt_required()
def delete_cart_item(item_id):
    user = current_user()
    item = CartItem.query.filter_by(id=item_id, user_id=user.id).first()
    if not item:
        return jsonify({"message": "Cart item not found"}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Cart item removed"}), 200
 
@cart_bp.route("/cart", methods=["DELETE"])
@jwt_required()
def empty_cart():
    user = current_user()
    CartItem.query.filter_by(user_id=user.id).delete()
    db.session.commit()
    return jsonify({"message": "Cart emptied"}), 200
 
@cart_bp.route("/cart/checkout", methods=["POST"])
@jwt_required()
def checkout():
    user = current_user()
    items = CartItem.query.filter_by(user_id=user.id).all()
    if not items:
        return jsonify({"message": "Cart is empty"}), 400
    # Validate stock and compute total
    total = 0.0
    for item in items:
        product = item.product
        if item.quantity > product.stock_quantity:
            return jsonify({"message": f"Insufficient stock for product {product.name}"}), 400
        total += product.price * item.quantity
    total = round(total, 2)
    if user.balance < total:
        return jsonify({"message": "Insufficient balance"}), 400
    # Deduct balance and reduce stock
    user.balance = round(user.balance - total, 2)
    order = Order(user_id=user.id, total_amount=total, status="completed")
    db.session.add(order)
    db.session.flush()
    for item in items:
        product = item.product
        product.stock_quantity -= item.quantity
        oi = OrderItem(order_id=order.id, product_id=product.id, quantity=item.quantity, price_at_purchase=product.price)
        db.session.add(oi)
    # Clear cart
    CartItem.query.filter_by(user_id=user.id).delete()
    db.session.commit()
    result = {
        "id": order.id,
        "user_id": order.user_id,
        "total_amount": order.total_amount,
        "created_at": order.created_at.isoformat(),
        "status": order.status,
        "items": [{"id": oi.id, "product_id": oi.product_id, "quantity": oi.quantity, "price_at_purchase": oi.price_at_purchase} for oi in order.items]
    }
    return jsonify(result), 200
