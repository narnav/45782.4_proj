from app.db import db
from bson import ObjectId
from datetime import datetime

def _to_str_id(v):
    try:
        return str(v) if v is not None else None
    except:
        return None


def _to_iso(dt):
    if not dt:
        return None
    if isinstance(dt, datetime):
        return dt.isoformat() + "Z"
    try:
        return str(dt)
    except:
        return None


def get_orders():
    orders = list(db.orders.find().sort("created_at", -1))
    result = []
    
    for o in orders:
        order_id = o.get("_id")
        raw_items = list(db.order_items.find({"order_id": order_id}))
        items = []

        for it in raw_items:
            pid = it.get("product_id")
            product_doc = None
            if pid:
                product_doc = db.products.find_one({"_id": pid})

            items.append({
                "id": _to_str_id(it.get("_id")),
                "order_id": _to_str_id(it.get("order_id")),
                "product_id": _to_str_id(pid),
                "product_name_snapshot": it.get("product_name_snapshot", ""),
                "quantity": int(it.get("quantity", 0)),
                "price_at_purchase": float(it.get("price_at_purchase", 0)),
                "line_total": float(it.get("line_total", 0)),
                "image_url": product_doc.get("image_url") if product_doc else None,
            })

        result.append({
            "id": _to_str_id(o.get("_id")),
            "user_id": _to_str_id(o.get("user_id")),
            "status": o.get("status", "pending"),
            "payment_status": o.get("payment_status", "unpaid"),
            "payment_method": o.get("payment_method"),
            "total": float(o.get("total", 0)),
            "discount_total": float(o.get("discount_total", 0)),
            "currency": o.get("currency", "ILS"),
            "created_at": _to_iso(o.get("created_at")),
            "items": items,
        })
    return result


def get_order_by_id(order_id):
    order = db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        return None

    return {
        "id": _to_str_id(order.get("_id")),
        "user_id": _to_str_id(order.get("user_id")),
        "status": order.get("status", "pending"),
        "payment_status": order.get("payment_status", "unpaid"),
        "payment_method": order.get("payment_method"),
        "total": float(order.get("total", 0)),
        "discount_total": float(order.get("discount_total", 0)),
        "currency": order.get("currency", "ILS"),
        "created_at": _to_iso(order.get("created_at")),
        "items": [],
    }


def get_orders_status_history():
    history = list(db.order_status_history.find().sort("changed_at", -1))
    out = []
    for h in history:
        out.append({
            "id": _to_str_id(h.get("_id")),
            "order_id": _to_str_id(h.get("order_id")),
            "old_status": h.get("old_status"),
            "new_status": h.get("new_status"),
            "changed_by_user_id": _to_str_id(h.get("changed_by_user_id")),
            "note": h.get("note"),
            "changed_at": _to_iso(h.get("changed_at")),
        })
    return out


def get_order_items():
    items = list(db.order_items.find())
    out = []
    for i in items:
        out.append({
            "id": _to_str_id(i.get("_id")),
            "order_id": _to_str_id(i.get("order_id")),
            "product_id": _to_str_id(i.get("product_id")),
            "product_name_snapshot": i.get("product_name_snapshot", ""),
            "quantity": int(i.get("quantity", 0)),
            "price_at_purchase": float(i.get("price_at_purchase", 0)),
            "line_total": float(i.get("line_total", 0)),
        })
    return out


def get_order_items_by_order(order_id):
    items = list(db.order_items.find({"order_id": ObjectId(order_id)}))
    out = []
    for i in items:
        out.append({
            "id": _to_str_id(i.get("_id")),
            "order_id": _to_str_id(i.get("order_id")),
            "product_id": _to_str_id(i.get("product_id")),
            "product_name_snapshot": i.get("product_name_snapshot", ""),
            "quantity": int(i.get("quantity", 0)),
            "price_at_purchase": float(i.get("price_at_purchase", 0)),
            "line_total": float(i.get("line_total", 0)),
        })
    return out


def get_orders_by_user(user_id):
    return get_orders_by_user_with_items(user_id)


def get_orders_by_user_with_items(user_id):
    orders = list(db.orders.find({"user_id": ObjectId(user_id)}).sort("created_at", -1))
    result = []

    for o in orders:
        order_id = o.get("_id")
        raw_items = list(db.order_items.find({"order_id": order_id}))
        items = []

        for it in raw_items:
            pid = it.get("product_id")
            product_doc = None
            if pid:
                product_doc = db.products.find_one({"_id": pid})

            items.append({
                "id": _to_str_id(it.get("_id")),
                "order_id": _to_str_id(it.get("order_id")),
                "product_id": _to_str_id(pid),
                "product_name_snapshot": it.get("product_name_snapshot", ""),
                "quantity": int(it.get("quantity", 0)),
                "price_at_purchase": float(it.get("price_at_purchase", 0)),
                "line_total": float(it.get("line_total", 0)),
                "image_url": product_doc.get("image_url") if product_doc else None,
            })

        result.append({
            "id": _to_str_id(o.get("_id")),
            "user_id": _to_str_id(o.get("user_id")),
            "status": o.get("status", "pending"),
            "payment_status": o.get("payment_status", "unpaid"),
            "payment_method": o.get("payment_method"),
            "total": float(o.get("total", 0)),
            "discount_total": float(o.get("discount_total", 0)),
            "currency": o.get("currency", "ILS"),
            "created_at": _to_iso(o.get("created_at")),
            "items": items,
        })

    return result


def checkout_create_order_from_cart(user_id, payment_method: str, currency: str = "ILS"):
    cart = db.carts.find_one({"user_id": ObjectId(user_id), "status": "active"})
    if not cart:
        return {"error": "No active cart"}, 400

    cart_id = cart["_id"]

    items = list(db.cart_items.find({"cart_id": cart_id}))
    if not items:
        return {"error": "Cart is empty"}, 400

    subtotal = 0.0
    discount_total = 0.0
    order_items = []

    for it in items:
        product = db.products.find_one({"_id": it["product_id"]})
        if not product:
            continue

        name = product.get("name", "")
        qty = int(it.get("quantity", 0))
        price = float(product.get("price", 0))
        line_total = price * qty
        subtotal += line_total

        if "דנונה" in name:
            sets = qty // 4
            if sets > 0:
                discount_total += sets * ((4 * price) - 10.00)

        elif "קולה" in name:
            sets = qty // 3
            if sets > 0:
                discount_total += sets * ((3 * price) - 19.90)

        elif "מיץ תפוזים" in name:
            sets = qty // 3
            if sets > 0:
                discount_total += sets * ((3 * price) - 24.90)

        elif "פיצה" in name and "קפואה" in name:
            sets = qty // 2
            if sets > 0:
                discount_total += sets * ((2 * price) - 39.90)

        elif any(v in name for v in ["מלפפון", "עגבנייה", "בצל", "תפוח אדמה"]):
            sets = qty // 6
            if sets > 0:
                discount_total += sets * price

        else:
            if qty >= 3:
                discount_total += line_total * 0.05

        order_items.append({
            "product_id": it["product_id"],
            "product_name_snapshot": name,
            "quantity": qty,
            "price_at_purchase": price,
            "line_total": line_total
        })

    total = subtotal - discount_total
    if total < 0:
        total = 0

    order_doc = {
        "user_id": ObjectId(user_id),
        "status": "pending",
        "total": total,
        "discount_total": discount_total,
        "payment_status": "unpaid",
        "payment_method": payment_method,
        "currency": currency.upper(),
        "created_at": datetime.utcnow()
    }

    order_res = db.orders.insert_one(order_doc)
    order_id = order_res.inserted_id

    for it in order_items:
        it["order_id"] = order_id
        db.order_items.insert_one(it)

    db.carts.update_one({"_id": cart_id}, {"$set": {"status": "checked_out"}})
    db.cart_items.delete_many({"cart_id": cart_id})

    return {
        "ok": True,
        "order_id": str(order_id),
        "subtotal": subtotal,
        "discount": discount_total,
        "total": total,
        "currency": currency.upper()
    }, 201


def delete_order(order_id, user_id):
    db.orders.delete_one({"_id": ObjectId(order_id), "user_id": ObjectId(user_id)})
    db.order_items.delete_many({"order_id": ObjectId(order_id)})
    return {"ok": True}