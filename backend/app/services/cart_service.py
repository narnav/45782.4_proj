from app.db import db
from bson import ObjectId
from datetime import datetime

def get_or_create_active_cart_id(user_id: str):
    cart = db.carts.find_one({"user_id": ObjectId(user_id), "status": "active"})
    if cart:
        return cart["_id"]

    cart_doc = {
        "user_id": ObjectId(user_id),
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    res = db.carts.insert_one(cart_doc)
    return res.inserted_id


def add_item_to_cart(cart_id, product_id: str, quantity: int):
    existing = db.cart_items.find_one({
        "cart_id": cart_id,
        "product_id": ObjectId(product_id)
    })

    if existing:
        db.cart_items.update_one(
            {"_id": existing["_id"]},
            {"$inc": {"quantity": quantity}, "$set": {"updated_at": datetime.utcnow()}}
        )
    else:
        db.cart_items.insert_one({
            "cart_id": cart_id,
            "product_id": ObjectId(product_id),
            "quantity": quantity,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        })


def set_item_quantity(cart_id, product_id: str, quantity: int):
    db.cart_items.update_one(
        {"cart_id": cart_id, "product_id": ObjectId(product_id)},
        {"$set": {"quantity": quantity, "updated_at": datetime.utcnow()}}
    )


def remove_item_from_cart(cart_id, product_id: str):
    db.cart_items.delete_one(
        {"cart_id": cart_id, "product_id": ObjectId(product_id)}
    )


def get_my_cart(user_id: str):
    cart_id = get_or_create_active_cart_id(user_id)

    items = list(db.cart_items.find({"cart_id": cart_id}))
    result_items = []

    for it in items:
        product = db.products.find_one({"_id": it["product_id"]})
        if not product:
            continue

        result_items.append({
            "product_id": str(product["_id"]),
            "name": product.get("name"),
            "price": product.get("price"),
            "image_url": product.get("image_url"),
            "quantity": it["quantity"]
        })

    return {
        "cart_id": str(cart_id),
        "items": result_items
    }
