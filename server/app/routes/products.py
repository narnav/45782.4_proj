from uuid import UUID

from flask import jsonify, request

from app import app
from app.models import Product


@app.get("/api/products")
def list_products():
    category_id = request.args.get("category")
    page = int(request.args.get("page", 1))
    page_size = int(request.args.get("page_size", 20))
    if page < 1 or page_size < 1 or page_size > 100:
        return jsonify({"error": "Invalid pagination"}), 400
    query = Product.query.filter_by(is_active=True)
    if category_id:
        try:
            query = query.filter_by(category_id=UUID(category_id))
        except Exception:
            return jsonify({"error": "Invalid category id"}), 400
    total = query.count()
    products = (
        query.order_by(Product.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return jsonify(
        {
            "items": [serialize_product(p) for p in products],
            "page": page,
            "page_size": page_size,
            "total": total,
        }
    )


@app.get("/api/products/<uuid:product_id>")
def get_product(product_id):
    product = Product.query.get(product_id)
    if not product or not product.is_active:
        return jsonify({"error": "Not found"}), 404
    return jsonify(serialize_product(product))


def serialize_product(product):
    return {
        "id": str(product.id),
        "name": product.name,
        "description": product.description,
        "price": float(product.price),
        "image_url": product.image_url,
        "stock": product.stock,
        "is_active": product.is_active,
        "category": {
            "id": str(product.category.id) if product.category else None,
            "name": product.category.name if product.category else None,
        },
    }