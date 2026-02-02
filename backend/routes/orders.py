from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from models import db, Order, User
from schemas import OrderSchema
 
orders_bp = Blueprint("orders", __name__)
order_schema = OrderSchema()
orders_schema = OrderSchema(many=True)
 
@orders_bp.route("/orders", methods=["GET"])
@jwt_required()
def list_orders():
    claims = get_jwt()
    role = claims.get("role", "user")
    if role == "admin":
        orders = Order.query.order_by(Order.created_at.desc()).all()
        # Include user info (email/name) in response as admin-visible fields
        result = []
        for o in orders:
            od = order_schema.dump(o)
            od["user"] = {"id": o.user.id, "name": o.user.name, "email": o.user.email}
            result.append(od)
        return jsonify(result), 200
 
    # else, user-specific
    from flask_jwt_extended import get_jwt_identity
    uid = int(get_jwt_identity())
    orders = Order.query.filter_by(user_id=uid).order_by(Order.created_at.desc()).all()
    return jsonify(orders_schema.dump(orders)), 200
