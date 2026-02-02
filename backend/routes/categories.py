from flask import Blueprint, request, jsonify
 
from models import db, Category
from schemas import CategorySchema
from marshmallow import ValidationError
from utils.jwt import admin_required
from flask_jwt_extended import jwt_required
 
categories_bp = Blueprint("categories", __name__)
category_schema = CategorySchema()
category_list_schema = CategorySchema(many=True)
 
@categories_bp.route("/categories", methods=["GET"])
def list_categories():
    cats = Category.query.order_by(Category.name.asc()).all()
    return jsonify(category_list_schema.dump(cats)), 200
 
@categories_bp.route("/categories", methods=["POST"])
@jwt_required()
@admin_required
def create_category():
    try:
        data = category_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    if Category.query.filter_by(name=data["name"]).first():
        return jsonify({"message": "Category name already exists"}), 400
    cat = Category(name=data["name"])
    db.session.add(cat)
    db.session.commit()
    return jsonify(category_schema.dump(cat)), 201
 
@categories_bp.route("/categories/<int:category_id>", methods=["PUT"])
@jwt_required()
@admin_required
def update_category(category_id):
    try:
        data = category_schema.load(request.json or {})
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400
    cat = db.session.get(Category, category_id)
    if not cat:
        return jsonify({"message": "Category not found"}), 404
    # ensure unique name
    exists = Category.query.filter(Category.name == data["name"], Category.id != category_id).first()
    if exists:
        return jsonify({"message": "Category name already exists"}), 400
    cat.name = data["name"]
    db.session.commit()
    return jsonify(category_schema.dump(cat)), 200
 
@categories_bp.route("/categories/<int:category_id>", methods=["DELETE"])
@jwt_required()
@admin_required
def delete_category(category_id):
    cat = db.session.get(Category, category_id)
    if not cat:
        return jsonify({"message": "Category not found"}), 404
    db.session.delete(cat)
    db.session.commit()
    return jsonify({"message": "Category deleted"}), 200
