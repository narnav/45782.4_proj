import { apiRequest } from "./client";
import type { Category } from "../types";

export function createCategory(name: string) {
  return apiRequest<Category>("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function deleteCategory(id: string) {
  return apiRequest(`/api/admin/categories/${id}`, { method: "DELETE" });
}

export function createProduct(payload: {
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id: string;
}) {
  return apiRequest("/api/admin/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id: string) {
  return apiRequest(`/api/admin/products/${id}`, { method: "DELETE" });
}
