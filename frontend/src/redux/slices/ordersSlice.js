import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
 
export const fetchOrders = createAsyncThunk("orders/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/orders");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to load orders" });
  }
});
 
export const adminCancelOrder = createAsyncThunk("orders/adminCancelOrder", async ({ orderId }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${orderId}`, { status: "cancelled" });
    return { orderId, data };
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to cancel order" });
  }
});
 
const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchOrders.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
 
      .addCase(adminCancelOrder.fulfilled, (state, action) => {
        const idx = state.items.findIndex(o => o.id === action.payload.orderId);
        if (idx !== -1) {
          state.items[idx].status = "cancelled";
        }
      })
      .addCase(adminCancelOrder.rejected, (state, action) => { state.error = action.payload; });
  },
});
 
export default ordersSlice.reducer;
