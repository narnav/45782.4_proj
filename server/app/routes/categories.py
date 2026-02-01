from flask import jsonify

from app import app
from app.models import Category


@app.get("/api/categories")
def list_categories():
    categories = Category.query.order_by(Category.name.asc()).all()
    return jsonify(
        [{"id": str(c.id), "name": c.name} for c in categories]
    )