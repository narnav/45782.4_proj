from uuid import UUID

from flask import jsonify, request

from app import app, db
from app.models import Cart, CartItem, Product
from app.utils.auth import require_auth


def get_or_create_cart(user):
    if user.cart:
        return user.cart
    cart = Cart(user_id=user.id)
    db.session.add(cart)
    db.session.commit()
    return cart


def serialize_cart_item(item):
    line_total = float(item.product.price) * item.quantity
    return {
        "id": str(item.id),
        "product": {
            "id": str(item.product.id),
            "name": item.product.name,
            "price": float(item.product.price),
            "image_url": item.product.image_url,
        },
        "quantity": item.quantity,
        "line_total": line_total,
    }


def serialize_cart(cart):
    sorted_items = sorted(
        cart.items, key=lambda item: (item.product.name.lower(), str(item.id))
    )
    items = [serialize_cart_item(item) for item in sorted_items]
    total = sum(item["line_total"] for item in items)
    return {"id": str(cart.id), "items": items, "total": total}


@app.get("/api/cart")
@require_auth
def get_cart(user):
    cart = get_or_create_cart(user)
    return jsonify(serialize_cart(cart))


@app.post("/api/cart/items")
@require_auth
def add_item(user):
    data = request.get_json() or {}
    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))
    if not product_id or quantity <= 0:
        return jsonify({"error": "Valid product_id and quantity required"}), 400
    try:
        product_uuid = UUID(str(product_id))
    except Exception:
        return jsonify({"error": "Invalid product id"}), 400
    product = Product.query.get(product_uuid)
    if not product or not product.is_active:
        return jsonify({"error": "Product not found"}), 404
    cart = get_or_create_cart(user)
    existing = CartItem.query.filter_by(
        cart_id=cart.id, product_id=product_uuid
    ).first()
    if existing:
        existing.quantity += quantity
    else:
        db.session.add(
            CartItem(cart_id=cart.id, product_id=product_uuid, quantity=quantity)
        )
    db.session.commit()
    return jsonify(serialize_cart(cart)), 201


@app.patch("/api/cart/items/<uuid:item_id>")
@require_auth
def update_item(user, item_id):
    data = request.get_json() or {}
    quantity = int(data.get("quantity", 0))
    cart = get_or_create_cart(user)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first()
    if not item:
        return jsonify({"error": "Item not found"}), 404
    if quantity <= 0:
        db.session.delete(item)
    else:
        item.quantity = quantity
    db.session.commit()
    return jsonify(serialize_cart(cart))


@app.delete("/api/cart/items/<uuid:item_id>")
@require_auth
def delete_item(user, item_id):
    cart = get_or_create_cart(user)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first()
    if not item:
        return jsonify({"error": "Item not found"}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify(serialize_cart(cart))


@app.delete("/api/cart")
@require_auth
def clear_cart(user):
    cart = get_or_create_cart(user)
    CartItem.query.filter_by(cart_id=cart.id).delete()
    db.session.commit()
    return jsonify(serialize_cart(cart))