import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { CART_STORAGE_KEY } from "../utils/config";

export type CartItem = {
  productId: string; 
  qty: number;
};

type CartState = {
  items: CartItem[];
};

const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (x: any) =>
          (typeof x?.productId === "string" || typeof x?.productId === "number") &&
          typeof x?.qty === "number"
      )
      .map((x: any) => ({ productId: String(x.productId), qty: Number(x.qty) }));
  } catch {
    return [];
  }
};

const saveCart = (items: CartItem[]) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

const initialState: CartState = {
  items: loadCart(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<{ productId: string; qty?: number }>) {
      const { productId, qty = 1 } = action.payload;
      const existing = state.items.find((i) => i.productId === productId);

      if (existing) existing.qty += qty;
      else state.items.push({ productId, qty });

      saveCart(state.items);
    },

    setQty(state, action: PayloadAction<{ productId: string; qty: number }>) {
      const { productId, qty } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (!item) return;

      if (qty <= 0) state.items = state.items.filter((i) => i.productId !== productId);
      else item.qty = qty;

      saveCart(state.items);
    },

    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
      saveCart(state.items);
    },

    clearCart(state) {
      state.items = [];
      saveCart(state.items);
    },

    replaceCart(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
      saveCart(state.items);
    },
  },
});

export const { addToCart, setQty, removeFromCart, clearCart, replaceCart } = cartSlice.actions;
export default cartSlice.reducer;
