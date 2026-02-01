import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { apiRequest } from "../api/client";
import type { Order, User } from "../types";

type OrdersProps = {
  user: User | null;
};

export default function Orders({ user }: OrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    apiRequest<Order[]>("/api/orders")
      .then(setOrders)
      .catch((err) => toast.error(err.message));
  }, [user, navigate]);

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="display-6 mb-0">Orders</h1>
        <span className="text-muted">
          <i className="bi bi-receipt me-1"></i>
          {orders.length} total
        </span>
      </div>
      {orders.length === 0 && <p className="text-muted">No orders yet.</p>}
      <div className="row g-3">
        {orders.map((order) => (
          <div key={order.id} className="col-12">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <strong>Order #{order.id}</strong>
                    <div className="text-muted small">
                      {new Date(order.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="fw-semibold">Total: ${order.total.toFixed(2)}</div>
                </div>
                <ul className="mt-3 mb-0">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.product.name} x {item.quantity} @ $
                      {item.unit_price.toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
