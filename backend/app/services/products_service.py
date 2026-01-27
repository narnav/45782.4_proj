from app.db import db
from bson import ObjectId

def load_products(category=None, ids=None):
    match_query = {"is_active": True}

    if ids:
        if isinstance(ids, str):
            ids = ids.split(",")
        
        obj_ids = []
        for i in ids:
            try:
                obj_ids.append(ObjectId(i.strip()))
            except:
                pass
        
        if obj_ids:
            match_query["_id"] = {"$in": obj_ids}

    if category and category != "all":
        match_query["category"] = category

    pipeline = [
        {"$match": match_query},
        {"$lookup": {
            "from": "categories",
            "localField": "category_id",
            "foreignField": "_id",
            "as": "cat"
        }},
        {"$addFields": {
            "category": {
                "$ifNull": [
                    {"$arrayElemAt": ["$cat.name", 0]},
                    "$category"
                ]
            }
        }},
        {"$project": {
            "name": 1,
            "price": 1,
            "description": 1,
            "image_url": 1,
            "category": 1,
            "category_id": 1
        }}
    ]

    products = list(db.products.aggregate(pipeline))

    for p in products:
        p["_id"] = str(p["_id"])
        if "category_id" in p and p["category_id"] is not None:
            try:
                p["category_id"] = str(p["category_id"])
            except Exception:
                pass

    return products


def load_categories():
    try:
        cats = list(db.categories.find({}, {"name": 1}))
        names = [c.get("name", "").strip() for c in cats if isinstance(c.get("name"), str) and c.get("name").strip()]
        names = sorted(set(names))
        if names:
            return names
    except Exception:
        pass

    cats = db.products.distinct("category", {"is_active": True})
    names = [c.strip() for c in cats if isinstance(c, str) and c.strip()]
    return sorted(set(names))


def add_new_product(data):
    if not data.get("name") or not data.get("price"):
        return None, "Name and Price are required"

    try:
        price = float(data["price"])
    except ValueError:
        return None, "Price must be a number"

    product_doc = {
        "name": data["name"],
        "description": data.get("description", ""),
        "price": price,
        "image_url": data.get("image_url", ""),
        "category": data.get("category", "general"),
        "is_active": True
    }

    res = db.products.insert_one(product_doc)
    return str(res.inserted_id), None


def delete_product(product_id):
    try:
        db.products.update_one(
            {"_id": ObjectId(product_id)},
            {"$set": {"is_active": False}}
        )
        return {"ok": True}
    except Exception as e:
        return {"error": str(e)}