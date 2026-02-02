from flask import Blueprint, request, jsonify
from models import db, Product, Category
from schemas import ProductCreateSchema, ProductUpdateSchema, StockUpdateSchema
from marshmallow import ValidationError
from flask_jwt_extended import jwt_required
from utils.jwt import admin_required
 
products_bp = Blueprint("products", __name__)
product_create_schema = ProductCreateSchema()
product_update_schema = ProductUpdateSchema()
stock_update_schema = StockUpdateSchema()
 
def serialize_product(p: Product):
    return {
        "id": p.id,
        "name": p.name,
        "category_id": p.category_id,
        "category_name": p.category.name if p.category else None,
        "price": p.price,
        "image_url": p.image_url,
        "stock_quantity": p.stock_quantity,
        "description": p.description,
    }
 
@products_bp.route("/products", methods=["GET"])
def list_products():
    category_id = request.args.get("category_id", type=int)
    search = request.args.get("search", type=str)
    sort = request.args.get("sort", type=str)  # name|-name|price|-price
 
    query = Product.query
    if category_id:
        query = query.filter(Product.category_id == category_id)
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))
 
    if sort:
        if sort == "name":
            query = query.order_by(Product.name.asc())
        elif sort == "-name":
            query = query.order_by(Product.name.desc())
        elif sort == "price":
            query = query.order_by(Product.price.asc())
        elif sort == "-price":
            query = query.order_by(Product.price.desc())
 
    products = query.all()
    return jsonify([serialize_product(p) for p in products]), 200
 
@products_bp.route("/products", methods=["POST"])
@jwt_required()
@admin_required
def create_product():
    try:
        data = product_create_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    category = db.session.get(Category, data["category_id"])
    if not category:
        return jsonify({"message": "Category not found"}), 404
    product = Product(**data)
    db.session.add(product)
    db.session.commit()
    return jsonify(serialize_product(product)), 201
 
@products_bp.route("/products/<int:product_id>", methods=["PUT"])
@jwt_required()
@admin_required
def update_product(product_id):
    try:
        data = product_update_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"message": "Product not found"}), 404
    if "category_id" in data:
        category = db.session.get(Category, data["category_id"])
        if not category:
            return jsonify({"message": "Category not found"}), 404
    for k, v in data.items():
        setattr(product, k, v)
    db.session.commit()
    return jsonify(serialize_product(product)), 200
 
@products_bp.route("/products/<int:product_id>", methods=["DELETE"])
@jwt_required()
@admin_required
def delete_product(product_id):
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"message": "Product not found"}), 404
    db.session.delete(product)
    db.session.commit()
    return jsonify({"message": "Product deleted"}), 200
 
@products_bp.route("/products/<int:product_id>/stock", methods=["PATCH"])
@jwt_required()
@admin_required
def update_stock(product_id):
    try:
        data = stock_update_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"message": "Product not found"}), 404
    product.stock_quantity = data["stock_quantity"]
    db.session.commit()
    return jsonify(serialize_product(product)), 200
