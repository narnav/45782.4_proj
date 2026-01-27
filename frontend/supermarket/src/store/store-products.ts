import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Product = {
  id: number;
  name: string;
  price: number;
  image?: string;
};

const loadFromStorage = (): Product[] => {
  try {
    const data = localStorage.getItem("cart");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveToStorage = (items: Product[]) => {
  localStorage.setItem("cart", JSON.stringify(items));
};

type ProductsState = {
  items: Product[];
};

const initialState: ProductsState = {
  items: loadFromStorage(),
};

const productsSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    addProduct(state, action: PayloadAction<Product>) {
      state.items.push(action.payload);
      saveToStorage(state.items);   
    },

    setProducts(state, action: PayloadAction<Product[]>) {
      state.items = action.payload;
      saveToStorage(state.items);
    },

    updateProduct(state, action: PayloadAction<Product>) {
      const index = state.items.findIndex(
        (p) => p.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;
        saveToStorage(state.items);
      }
    },

    removeProduct(state, action: PayloadAction<number>) {
      state.items = state.items.filter(
        (p) => p.id !== action.payload
      );
      saveToStorage(state.items);
    },

    clearProducts(state) {
      state.items = [];
      saveToStorage(state.items);
    },
  },
});

export const {
  addProduct,
  setProducts,
  updateProduct,
  removeProduct,
  clearProducts,
} = productsSlice.actions;

export default productsSlice.reducer;
