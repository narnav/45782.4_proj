from uuid import UUID

from flask import jsonify, request

from app import app, db
from app.models import Category, Product
from app.utils.auth import require_admin


def apply_updates(model, data, fields):
    for field in fields:
        if field in data:
            setattr(model, field, data[field])


@app.post("/api/admin/products")
@require_admin
def create_product(user):
    data = request.get_json() or {}
    name = data.get("name", "").strip()
    price = data.get("price")
    category_id = data.get("category_id")
    if not name or price is None or not category_id:
        return jsonify({"error": "name, price, category_id required"}), 400
    try:
        category_uuid = UUID(str(category_id))
    except Exception:
        return jsonify({"error": "Invalid category id"}), 400
    category = Category.query.get(category_uuid)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    product = Product(
        name=name,
        description=data.get("description", ""),
        price=price,
        image_url=data.get("image_url"),
        stock=data.get("stock"),
        is_active=bool(data.get("is_active", True)),
        category_id=category_uuid,
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({"id": str(product.id)}), 201


@app.patch("/api/admin/products/<uuid:product_id>")
@require_admin
def update_product(user, product_id):
    data = request.get_json() or {}
    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Not found"}), 404
    apply_updates(product, data, ["name", "description", "price", "image_url", "stock"])
    if "is_active" in data:
        product.is_active = bool(data["is_active"])
    if "category_id" in data:
        try:
            category_uuid = UUID(str(data["category_id"]))
        except Exception:
            return jsonify({"error": "Invalid category id"}), 400
        category = Category.query.get(category_uuid)
        if not category:
            return jsonify({"error": "Category not found"}), 404
        product.category_id = category_uuid
    db.session.commit()
    return jsonify({"ok": True})


@app.delete("/api/admin/products/<uuid:product_id>")
@require_admin
def delete_product(user, product_id):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Not found"}), 404
    product.is_active = False
    db.session.commit()
    return jsonify({"ok": True})


@app.post("/api/admin/categories")
@require_admin
def create_category(user):
    data = request.get_json() or {}
    name = data.get("name", "").strip().lower()
    if not name:
        return jsonify({"error": "Name is required"}), 400
    if Category.query.filter_by(name=name).first():
        return jsonify({"error": "Category exists"}), 409
    category = Category(name=name)
    db.session.add(category)
    db.session.commit()
    return jsonify({"id": str(category.id), "name": category.name}), 201


@app.patch("/api/admin/categories/<uuid:category_id>")
@require_admin
def update_category(user, category_id):
    data = request.get_json() or {}
    category = Category.query.get(category_id)
    if not category:
        return jsonify({"error": "Not found"}), 404
    if "name" in data and data["name"].strip():
        category.name = data["name"].strip().lower()
    db.session.commit()
    return jsonify({"ok": True})


@app.delete("/api/admin/categories/<uuid:category_id>")
@require_admin
def delete_category(user, category_id):
    category = Category.query.get(category_id)
    if not category:
        return jsonify({"error": "Not found"}), 404
    db.session.delete(category)
    db.session.commit()
    return jsonify({"ok": True})