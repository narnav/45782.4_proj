import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

type CheckoutProps = {
  onCheckout: (cardNumber: string, cardExpiry: string) => Promise<void>;
};

export default function Checkout({ onCheckout }: CheckoutProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.length < 12 || cardNumber.length > 19) {
      toast.error("Card number must be 12-19 digits");
      return;
    }
    if (cardExpiry.length < 4 || cardExpiry.length > 7) {
      toast.error("Expiry must be 4-7 chars");
      return;
    }
    try {
      await onCheckout(cardNumber, cardExpiry);
      toast.success("Order placed");
      navigate("/orders");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <section>
      <div className="row g-4">
        <div className="col-md-6">
          <h1 className="display-6">Checkout</h1>
          <p className="text-muted">Mock payment form. No real charge.</p>
        </div>
        <div className="col-md-6">
          <form className="card p-4 shadow-sm border-0" onSubmit={handleSubmit}>
            <label className="form-label">
              Card number
              <input
                className="form-control"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="1234123412341234"
              />
            </label>
            <label className="form-label mt-3">
              Expiry
              <input
                className="form-control"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="MM/YY"
              />
            </label>
            <button type="submit" className="btn btn-dark mt-4">
              <i className="bi bi-credit-card-2-front me-2"></i>
              Place order
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
