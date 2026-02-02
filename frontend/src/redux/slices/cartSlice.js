import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
 
export const fetchCart = createAsyncThunk("cart/fetchCart", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/cart");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to load cart" });
  }
});
 
export const addToCart = createAsyncThunk("cart/addToCart", async ({ product_id, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/cart/items", { product_id, quantity });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Add to cart failed" });
  }
});
 
export const updateCartItem = createAsyncThunk("cart/updateCartItem", async ({ id, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/cart/items/${id}`, { quantity });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Update cart failed" });
  }
});
 
export const deleteCartItem = createAsyncThunk("cart/deleteCartItem", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/cart/items/${id}`);
    return { id, message: data.message };
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Remove cart item failed" });
  }
});
 
export const emptyCart = createAsyncThunk("cart/emptyCart", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.delete("/cart");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Empty cart failed" });
  }
});
 
export const checkout = createAsyncThunk("cart/checkout", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/cart/checkout");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Checkout failed" });
  }
});
 
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    total: 0,
    loading: false,
    error: null,
    lastOrder: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCart.fulfilled, (state, action) => { state.loading = false; state.items = action.payload.items; state.total = action.payload.total; })
      .addCase(fetchCart.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
 
      .addCase(addToCart.fulfilled, (state, action) => { state.items.push(action.payload); state.total += action.payload.subtotal; })
      .addCase(addToCart.rejected, (state, action) => { state.error = action.payload; })
 
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const idx = state.items.findIndex(i => i.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
          state.total = state.items.reduce((sum, i) => sum + i.subtotal, 0);
        }
      })
      .addCase(updateCartItem.rejected, (state, action) => { state.error = action.payload; })
 
      .addCase(deleteCartItem.fulfilled, (state, action) => {
        state.items = state.items.filter(i => i.id !== action.payload.id);
        state.total = state.items.reduce((sum, i) => sum + i.subtotal, 0);
      })
      .addCase(deleteCartItem.rejected, (state, action) => { state.error = action.payload; })
 
      .addCase(emptyCart.fulfilled, (state) => { state.items = []; state.total = 0; })
      .addCase(emptyCart.rejected, (state, action) => { state.error = action.payload; })
 
      .addCase(checkout.fulfilled, (state, action) => {
        state.lastOrder = action.payload;
        state.items = [];
        state.total = 0;
      })
      .addCase(checkout.rejected, (state, action) => { state.error = action.payload; });
  },
});
 
export default cartSlice.reducer;
