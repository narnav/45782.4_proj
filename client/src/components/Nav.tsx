import React from "react";
import { Link } from "react-router-dom";
import type { Cart, User } from "../types";

type NavProps = {
  user: User | null;
  cart: Cart | null;
  onLogout: () => Promise<void>;
};

export default function Nav({ user, cart, onLogout }: NavProps) {
  const cartCount = cart
    ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top shadow-sm">
      <div className="container">
        <Link to="/" className="navbar-brand fw-bold">
          <i className="bi bi-basket-fill me-2"></i>
          Supermarket
        </Link>
        <div className="navbar-nav ms-auto align-items-lg-center gap-2">
          <Link to="/cart" className="nav-link position-relative">
            <i className="bi bi-cart2 me-1"></i>
            Cart
            {cartCount > 0 && (
              <span className="badge rounded-pill text-bg-danger ms-2">
                {cartCount}
              </span>
            )}
          </Link>
          <Link to="/orders" className="nav-link">
            <i className="bi bi-receipt me-1"></i>
            Orders
          </Link>
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-link">
              <i className="bi bi-gear me-1"></i>
              Admin
            </Link>
          )}
          {user ? (
            <>
              <span className="badge text-bg-dark px-3 py-2">
                <i className="bi bi-person-circle me-1"></i>
                {user.email}
              </span>
              <button className="btn btn-outline-dark btn-sm" onClick={onLogout}>
                <i className="bi bi-box-arrow-right me-1"></i>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn btn-outline-dark btn-sm">
                Login
              </Link>
              <Link to="/auth?mode=register" className="btn btn-dark btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
