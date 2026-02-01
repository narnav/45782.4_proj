from flask import jsonify, request

from app import app, db
from app.models import CartItem, Order, OrderItem
from app.utils.auth import require_auth


def serialize_order(order):
    return {
        "id": str(order.id),
        "total": float(order.total),
        "created_at": order.created_at.isoformat(),
        "items": [
            {
                "id": str(item.id),
                "product": {
                    "id": str(item.product.id),
                    "name": item.product.name,
                },
                "quantity": item.quantity,
                "unit_price": float(item.unit_price),
            }
            for item in order.items
        ],
    }


@app.post("/api/orders/checkout")
@require_auth
def checkout(user):
    data = request.get_json() or {}
    card_number = str(data.get("card_number", "")).strip()
    card_expiry = str(data.get("card_expiry", "")).strip()
    if len(card_number) < 12 or len(card_number) > 19:
        return jsonify({"error": "Invalid card number length"}), 400
    if len(card_expiry) < 4 or len(card_expiry) > 7:
        return jsonify({"error": "Invalid expiry length"}), 400

    cart = user.cart
    if not cart or not cart.items:
        return jsonify({"error": "Cart is empty"}), 400

    total = sum(float(item.product.price) * item.quantity for item in cart.items)

    order = Order(user_id=user.id, total=total)
    db.session.add(order)
    db.session.flush()

    order_items = [
        OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.product.price,
        )
        for item in cart.items
    ]
    db.session.add_all(order_items)
    CartItem.query.filter_by(cart_id=cart.id).delete()
    db.session.commit()

    return jsonify(serialize_order(order)), 201


@app.get("/api/orders")
@require_auth
def list_orders(user):
    orders = Order.query.filter_by(user_id=user.id).order_by(Order.created_at.desc()).all()
    return jsonify([serialize_order(o) for o in orders])