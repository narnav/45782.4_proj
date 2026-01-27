from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.payments_service import (
    paypal_create_order,
    paypal_capture_order,
    stripe_create_payment_intent,
    stripe_handle_webhook,
    verify_stripe_payment
)

payments_bp = Blueprint("payments", __name__)

@payments_bp.route("/payments/paypal/create-order", methods=["POST"])
@jwt_required()
def paypal_create_order_route():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    order_id = data.get("order_id")

    result, status = paypal_create_order(order_id, user_id)
    return jsonify(result), status


@payments_bp.route("/payments/paypal/capture", methods=["POST"])
@jwt_required()
def paypal_capture_route():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    paypal_order_id = data.get("paypal_order_id")

    result, status = paypal_capture_order(paypal_order_id, user_id)
    return jsonify(result), status


@payments_bp.route("/payments/stripe/create-intent", methods=["POST"])
@jwt_required()
def stripe_create_intent_route():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    order_id = data.get("order_id")

    result, status = stripe_create_payment_intent(order_id, user_id)
    return jsonify(result), status


@payments_bp.route("/webhooks/stripe", methods=["POST"])
def stripe_webhook_route():
    payload = request.get_data(as_text=False)
    sig_header = request.headers.get("Stripe-Signature", "")

    result, status = stripe_handle_webhook(payload, sig_header)
    return jsonify(result), status


@payments_bp.route("/payments/stripe/verify", methods=["POST"])
@jwt_required()
def verify_stripe_route():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    order_id = data.get("order_id")

    result, status = verify_stripe_payment(order_id, user_id)
    return jsonify(result), status