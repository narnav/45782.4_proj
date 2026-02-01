import { apiRequest } from "./client";
import type { Cart } from "../types";

export function fetchCart() {
  return apiRequest<Cart>("/api/cart");
}

export function addItem(productId: string, quantity = 1) {
  return apiRequest<Cart>("/api/cart/items", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, quantity }),
  });
}

export function updateItem(itemId: string, quantity: number) {
  return apiRequest<Cart>(`/api/cart/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeItem(itemId: string) {
  return apiRequest<Cart>(`/api/cart/items/${itemId}`, {
    method: "DELETE",
  });
}

export function clearCart() {
  return apiRequest<Cart>("/api/cart", { method: "DELETE" });
}

export function checkout(cardNumber: string, cardExpiry: string) {
  return apiRequest("/api/orders/checkout", {
    method: "POST",
    body: JSON.stringify({ card_number: cardNumber, card_expiry: cardExpiry }),
  });
}
