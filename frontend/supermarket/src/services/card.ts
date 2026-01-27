import { CART_STORAGE_KEY } from "../utils/config";
import { api } from "./api";

class CartService {
  public async getMyCart() {
    const res = await api.get("/cart");
    return res.data;
  }

  public async addToCart(product_id: string, quantity: number = 1) {
    const res = await api.post("/cart/items", { product_id, quantity });
    return res.data;
  }

  public async setQuantity(product_id: string, quantity: number) {
    const res = await api.patch(`/cart/items/${product_id}`, { quantity });
    return res.data;
  }

  public async removeItem(product_id: string) {
    const res = await api.delete(`/cart/items/${product_id}`);
    return res.data;
  }

  public async syncLocalCartToServer() {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return;

    try {
      const items = JSON.parse(raw);
      if (!Array.isArray(items) || items.length === 0) return;

      const promises = items.map((it: any) => {
        const product_id = String(it.productId);
        const quantity = Number(it.qty ?? 1);

        if (product_id && quantity > 0) {
          return this.addToCart(product_id, quantity);
        }
        return Promise.resolve();
      });

      await Promise.all(promises);
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
      console.error("Error syncing cart:", error);
    }
  }

  public async syncAndFetchMergedCart() {
    await this.syncLocalCartToServer();
    return await this.getMyCart();
  }
}

const cartService = new CartService();
export default cartService;
