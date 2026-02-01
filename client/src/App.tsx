import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import * as cartApi from "./api/cart";
import { apiRequest } from "./api/client";
import Nav from "./components/Nav";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import Catalog from "./pages/Catalog";
import Checkout from "./pages/Checkout";
import ProductDetail from "./pages/ProductDetail";
import Admin from "./pages/Admin";
import Orders from "./pages/Orders";
import type { Cart as CartType, User } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartType | null>(null);

  const refreshAuth = async () => {
    try {
      const me = await apiRequest<User>("/api/auth/me");
      setUser(me);
    } catch {
      setUser(null);
    }
  };

  const login = async (email: string, password: string) => {
    const me = await apiRequest<User>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setUser(me);
  };

  const register = async (email: string, password: string) => {
    await apiRequest<User>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  };

  const logout = async () => {
    await apiRequest("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCart(null);
  };

  const refreshCart = async () => {
    const next = await cartApi.fetchCart();
    setCart(next);
  };

  const addItem = async (productId: string, quantity = 1) => {
    const next = await cartApi.addItem(productId, quantity);
    setCart(next);
  };

  const updateItem = async (itemId: string, quantity: number) => {
    const next = await cartApi.updateItem(itemId, quantity);
    setCart(next);
  };

  const removeItem = async (itemId: string) => {
    const next = await cartApi.removeItem(itemId);
    setCart(next);
  };

  const clearCart = async () => {
    const next = await cartApi.clearCart();
    setCart(next);
  };

  const checkout = async (cardNumber: string, cardExpiry: string) => {
    await cartApi.checkout(cardNumber, cardExpiry);
    setCart(null);
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  useEffect(() => {
    if (user) {
      refreshCart().catch(() => {});
    } else {
      setCart(null);
    }
  }, [user]);

  return (
    <>
      <Nav user={user} cart={cart} onLogout={logout} />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Catalog user={user} onAddItem={addItem} />} />
          <Route
            path="/products/:id"
            element={<ProductDetail user={user} onAddItem={addItem} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                user={user}
                cart={cart}
                refreshCart={refreshCart}
                updateItem={updateItem}
                removeItem={removeItem}
                clearCart={clearCart}
              />
            }
          />
          <Route path="/checkout" element={<Checkout onCheckout={checkout} />} />
          <Route path="/orders" element={<Orders user={user} />} />
          <Route path="/admin" element={<Admin user={user} />} />
          <Route
            path="/auth"
            element={<Auth onLogin={login} onRegister={register} />}
          />
        </Routes>
      </main>
    </>
  );
}
