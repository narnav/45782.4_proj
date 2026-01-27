from flask import Blueprint, jsonify, request
from app.services.products_service import (
    load_products,
    load_categories,
    add_new_product,
    delete_product
)

products_bp = Blueprint("products", __name__)

@products_bp.route("/products", methods=["GET"])
def get_products_route():
    category = request.args.get("category")
    ids = request.args.get("ids")
    data = load_products(category, ids)
    return jsonify(data), 200

@products_bp.route("/categories", methods=["GET"])
def get_categories_route():
    data = load_categories()
    return jsonify(data), 200

@products_bp.route("/products", methods=["POST"])
def add_product_route():
    data = request.get_json() or {}
    res, err = add_new_product(data)
    if err:
        return jsonify({"error": err}), 400
    return jsonify(res), 201

@products_bp.route("/products/<string:product_id>", methods=["DELETE"])
def delete_product_route(product_id):
    res = delete_product(product_id)
    return jsonify(res), 200