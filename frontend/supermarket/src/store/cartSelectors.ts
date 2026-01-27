import type { RootState } from "./store";

export const selectCartItems = (state: any) => state.cart.items;

export const selectCartView = (state: RootState) => {
  return state.cart.items
    .map((item) => {
      const product = state.products.items.find(
        (p: any) => String(p._id ?? p.id) === String(item.productId)
      );
      if (!product) return null;

      return { product, qty: item.qty };
    })
    .filter(Boolean) as Array<{ product: any; qty: number }>;
};
