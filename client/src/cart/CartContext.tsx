import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

import type { Cart } from "../types";
import * as cartApi from "../api/cart";

type CartContextValue = {
  cart: Cart | null;
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: (cardNumber: string, cardExpiry: string) => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await cartApi.fetchCart();
      setCart(next);
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    const next = await cartApi.addItem(productId, quantity);
    setCart(next);
  }, []);

  const updateItem = useCallback(async (itemId: string, quantity: number) => {
    const next = await cartApi.updateItem(itemId, quantity);
    setCart(next);
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const next = await cartApi.removeItem(itemId);
    setCart(next);
  }, []);

  const clearCart = useCallback(async () => {
    const next = await cartApi.clearCart();
    setCart(next);
  }, []);

  const checkout = useCallback(async (cardNumber: string, cardExpiry: string) => {
    await cartApi.checkout(cardNumber, cardExpiry);
    setCart(null);
  }, []);

  const value = useMemo(
    () => ({
      cart,
      loading,
      refresh,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      checkout,
    }),
    [cart, loading, refresh, addItem, updateItem, removeItem, clearCart, checkout]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
