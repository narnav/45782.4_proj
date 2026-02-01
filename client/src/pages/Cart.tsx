import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import type { Cart as CartType, User } from "../types";

type CartProps = {
  user: User | null;
  cart: CartType | null;
  refreshCart: () => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
};

export default function Cart({
  user,
  cart,
  refreshCart,
  updateItem,
  removeItem,
  clearCart,
}: CartProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    refreshCart().catch((err) => toast.error(err.message));
  }, [user, navigate]);

  if (!cart) return <div>Loading...</div>;

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="display-6 mb-0">Your basket</h1>
        <span className="text-muted">
          <i className="bi bi-basket me-1"></i>
          {cart.items.length} items
        </span>
      </div>
      {cart.items.length === 0 && <p className="text-muted">Cart is empty.</p>}
      <div className="list-group mb-4">
        {cart.items.map((item) => (
          <div key={item.id} className="list-group-item d-flex gap-3 align-items-center">
            <div className="flex-grow-1">
              <div className="fw-semibold">{item.product.name}</div>
              <div className="text-muted small">
                ${item.product.price.toFixed(2)} each
              </div>
            </div>
            <input
              type="number"
              min={1}
              className="form-control form-control-sm w-25"
              value={item.quantity}
              onChange={(e) =>
                updateItem(item.id, Number(e.target.value)).catch((err) =>
                  toast.error(err.message)
                )
              }
            />
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() =>
                removeItem(item.id).catch((err) => toast.error(err.message))
              }
            >
              <i className="bi bi-trash me-1"></i>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="d-flex align-items-center justify-content-between p-3 rounded-3 bg-light">
        <div className="fs-5 fw-semibold">Total: ${cart.total.toFixed(2)}</div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-dark"
            onClick={() => clearCart().catch((err) => toast.error(err.message))}
          >
            Clear
          </button>
          <button className="btn btn-dark" onClick={() => navigate("/checkout")}>
            Checkout
          </button>
        </div>
      </div>
    </section>
  );
}
