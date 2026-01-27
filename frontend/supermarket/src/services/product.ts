import type { Product } from "../models/product_model";
import { api } from "./api";

class ProductService {
  async get_products(category?: string) {
    const res = await api.get<Product[]>("/products", {
      params: category && category !== "all" ? { category } : {},
    });
    return res.data;
  }

  async get_categories() {
    const res = await api.get<string[]>("/categories");
    return res.data;
  }

  async get_products_by_ids(ids: string[]) {
    const unique = Array.from(new Set(ids.map(String).filter(Boolean)));
    if (unique.length === 0) return [];
    const res = await api.get<Product[]>("/products", {
      params: { ids: unique.join(",") },
    });
    const arr = Array.isArray(res.data) ? res.data : (res.data as any)?.items ?? [];
    return arr;
  }

  async get_product_by_id(id: string) {
    const arr = await this.get_products_by_ids([String(id)]);
    return arr[0] ?? null;
  }

  async addProduct(product: { name: string; description: string; price: string | number; image_url: string; category: string }) {
    const res = await api.post("/products", product);
    return res.data;
  }

  async deleteProduct(id: string) {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  }
}

export const productService = new ProductService();