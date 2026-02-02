from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt, get_jwt_identity
from flask import jsonify
 
from models import User, db
 
def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        claims = get_jwt()
        if not claims or claims.get("role") != "admin":
            return jsonify({"message": "Admin privileges required"}), 403
        return fn(*args, **kwargs)
    return wrapper
 
def current_user():
    identity = get_jwt_identity()
    if identity is None:
        return None
 
    try:
        uid = int(identity)
    except (TypeError, ValueError):
        return None
 
    return db.session.get(User, uid)
