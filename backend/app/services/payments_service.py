import os
import requests
import stripe
from datetime import datetime
from app.db import db
from bson import ObjectId

PAYPAL_BASE_URL = os.getenv("PAYPAL_BASE_URL", "https://api-m.sandbox.paypal.com")
PAYPAL_CLIENT_ID = os.getenv("PAYPAL_CLIENT_ID", "")
PAYPAL_SECRET = os.getenv("PAYPAL_SECRET", "")
STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET", "")

if STRIPE_SECRET_KEY:
    stripe.api_key = STRIPE_SECRET_KEY


def _get_order_for_payment(order_id: str, user_id: str):
    return db.orders.find_one({
        "_id": ObjectId(order_id),
        "user_id": ObjectId(user_id)
    })


def _set_payment_provider_ref(order_id: str, ref: str):
    db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"payment_provider_ref": ref}}
    )


def _mark_order_paid(order_id: str, method: str):
    db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {
            "payment_status": "paid",
            "payment_method": method,
            "status": "paid",
            "updated_at": datetime.utcnow()
        }}
    )

    db.order_status_history.insert_one({
        "order_id": ObjectId(order_id),
        "old_status": "pending",
        "new_status": "paid",
        "note": f"Payment successful via {method}",
        "changed_at": datetime.utcnow()
    })


def _mark_order_failed(order_id: str, method: str, error_msg: str):
    db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {
            "payment_status": "failed",
            "payment_method": method,
            "payment_error": error_msg[:255],
            "updated_at": datetime.utcnow()
        }}
    )


def _paypal_get_access_token():
    if not PAYPAL_CLIENT_ID or not PAYPAL_SECRET:
        return None, "Missing PAYPAL_CLIENT_ID / PAYPAL_SECRET"

    try:
        r = requests.post(
            f"{PAYPAL_BASE_URL}/v1/oauth2/token",
            auth=(PAYPAL_CLIENT_ID, PAYPAL_SECRET),
            headers={"Accept": "application/json"},
            data={"grant_type": "client_credentials"},
            timeout=20,
        )
        if r.status_code != 200:
            return None, r.text

        return r.json().get("access_token"), None
    except Exception as e:
        return None, str(e)


def paypal_create_order(order_id: str, user_id: str):
    order = _get_order_for_payment(order_id, user_id)
    if not order:
        return {"error": "Order not found"}, 404

    if order.get("payment_status") == "paid":
        return {"error": "Order already paid"}, 409

    access_token, err = _paypal_get_access_token()
    if err:
        return {"error": f"PayPal Token Error: {err}"}, 500

    total = float(order.get("total", 0))
    currency = (order.get("currency") or "ILS").upper()
    
    payload = {
        "intent": "CAPTURE",
        "purchase_units": [{
            "reference_id": str(order["_id"]),
            "amount": {
                "currency_code": currency,
                "value": f"{total:.2f}"
            }
        }],
        "application_context": {
            "return_url": "http://localhost:5173/payment/success", 
            "cancel_url": "http://localhost:5173/payment/cancel"
        }
    }

    try:
        r = requests.post(
            f"{PAYPAL_BASE_URL}/v2/checkout/orders",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {access_token}",
            },
            json=payload,
            timeout=20,
        )

        if r.status_code not in (200, 201):
            return {"error": "PayPal create order failed", "details": r.text}, 500

        data = r.json()
        paypal_order_id = data.get("id")

        if paypal_order_id:
            _set_payment_provider_ref(order_id, paypal_order_id)

        return {
            "paypal_order_id": paypal_order_id, 
            "paypal": data 
        }, 200
        
    except Exception as e:
        return {"error": str(e)}, 500


def paypal_capture_order(paypal_order_id: str, user_id: str):
    order = db.orders.find_one({
        "payment_provider_ref": paypal_order_id,
        "user_id": ObjectId(user_id)
    })

    if not order:
        return {"error": "Order not found"}, 404

    access_token, err = _paypal_get_access_token()
    if err:
        return {"error": err}, 500

    try:
        r = requests.post(
            f"{PAYPAL_BASE_URL}/v2/checkout/orders/{paypal_order_id}/capture",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {access_token}",
            },
            timeout=20,
        )

        if r.status_code not in (200, 201):
            _mark_order_failed(str(order["_id"]), "paypal", r.text)
            return {"error": "PayPal capture failed"}, 500

        data = r.json()
        status = (data.get("status") or "").upper()

        if status == "COMPLETED":
            _mark_order_paid(str(order["_id"]), "paypal")
            return {"ok": True}, 200

        _mark_order_failed(str(order["_id"]), "paypal", f"PayPal status: {status}")
        return {"error": "Payment not completed"}, 400
    except Exception as e:
        return {"error": str(e)}, 500


def stripe_create_payment_intent(order_id: str, user_id: str):
    order = _get_order_for_payment(order_id, user_id)
    if not order:
        return {"error": "Order not found"}, 404

    if order.get("payment_status") == "paid":
        return {"error": "Order already paid"}, 409

    total = float(order.get("total", 0))
    currency = (order.get("currency") or "ils").lower()
    amount = int(round(total * 100))
    
    try:
        intent = stripe.PaymentIntent.create(
            amount=amount,
            currency=currency,
            payment_method_types=["card"],
            metadata={
                "order_id": str(order["_id"]),
                "user_id": user_id
            },
        )

        db.orders.update_one(
            {"_id": ObjectId(order_id)},
            {"$set": {
                "payment_provider_ref": intent.id,
                "stripe_payment_intent": intent.id,
                "payment_status": "unpaid"
            }}
        )

        return {
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id
        }, 200
    except Exception as e:
        return {"error": str(e)}, 500


def stripe_handle_webhook(payload: bytes, sig_header: str):
    if not STRIPE_WEBHOOK_SECRET:
        return {"error": "Missing STRIPE_WEBHOOK_SECRET"}, 500

    try:
        event = stripe.Webhook.construct_event(
            payload=payload,
            sig_header=sig_header,
            secret=STRIPE_WEBHOOK_SECRET,
        )

        event_type = event.get("type", "")
        data_object = (event.get("data", {}) or {}).get("object", {}) or {}
        pi_id = data_object.get("id")
        order = db.orders.find_one({"payment_provider_ref": pi_id})
        
        if not order:
            return {"ok": True}, 200

        if event_type == "payment_intent.succeeded":
            _mark_order_paid(str(order["_id"]), "credit")
            return {"ok": True}, 200

        if event_type == "payment_intent.payment_failed":
            msg = (data_object.get("last_payment_error") or {}).get("message", "")
            _mark_order_failed(str(order["_id"]), "credit", msg or "payment_failed")
            return {"ok": True}, 200

        return {"ok": True}, 200
    except Exception as e:
        return {"error": str(e)}, 400


def verify_stripe_payment(order_id: str, user_id: str):
    order = _get_order_for_payment(order_id, user_id)
    if not order:
        return {"error": "Order not found"}, 404

    pi_id = order.get("stripe_payment_intent") or order.get("payment_provider_ref")
    if not pi_id:
        return {"error": "No Stripe Intent found"}, 400

    try:
        intent = stripe.PaymentIntent.retrieve(pi_id)
        if intent.status == "succeeded":
            _mark_order_paid(str(order["_id"]), "credit")
            return {"ok": True, "status": "paid"}, 200
        else:
            return {"error": f"Payment status: {intent.status}"}, 400
    except Exception as e:
        return {"error": str(e)}, 500