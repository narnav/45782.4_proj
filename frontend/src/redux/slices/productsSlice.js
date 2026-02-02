import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

// Public fetches
export const fetchCategories = createAsyncThunk("products/fetchCategories", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/categories");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to load categories" });
  }
});

export const fetchProducts = createAsyncThunk("products/fetchProducts", async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const { data } = await api.get(`/products${query ? `?${query}` : ""}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to load products" });
  }
});

// Admin: Categories
export const adminCreateCategory = createAsyncThunk("products/adminCreateCategory", async ({ name }, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/categories", { name });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to create category" });
  }
});

export const adminUpdateCategory = createAsyncThunk("products/adminUpdateCategory", async ({ id, name }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/categories/${id}`, { name });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to update category" });
  }
});

export const adminDeleteCategory = createAsyncThunk("products/adminDeleteCategory", async ({ id }, { rejectWithValue }) => {
  try {
    await api.delete(`/categories/${id}`);
    return { id };
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to delete category" });
  }
});

// Admin: Products
export const adminCreateProduct = createAsyncThunk("products/adminCreateProduct", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/products", payload);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to create product" });
  }
});

export const adminUpdateProduct = createAsyncThunk("products/adminUpdateProduct", async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to update product" });
  }
});

export const adminDeleteProduct = createAsyncThunk("products/adminDeleteProduct", async ({ id }, { rejectWithValue }) => {
  try {
    await api.delete(`/products/${id}`);
    return { id };
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to delete product" });
  }
});

export const adminUpdateStock = createAsyncThunk("products/adminUpdateStock", async ({ id, stock_quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/products/${id}/stock`, { stock_quantity });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to update stock" });
  }
});

const productsSlice = createSlice({
  name: "products",
  initialState: {
    categories: [],
    items: [],
    loading: false,
    error: null,
    filters: { search: "", category_id: null, sort: "name" },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      // Public loads
      .addCase(fetchCategories.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCategories.fulfilled, (state, action) => { state.loading = false; state.categories = action.payload; })
      .addCase(fetchCategories.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchProducts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Admin Categories
      .addCase(adminCreateCategory.fulfilled, (state, action) => { state.categories.push(action.payload); })
      .addCase(adminCreateCategory.rejected, (state, action) => { state.error = action.payload; })
      .addCase(adminUpdateCategory.fulfilled, (state, action) => {
        const idx = state.categories.findIndex(c => c.id === action.payload.id);
        if (idx !== -1) state.categories[idx] = action.payload;
      })
      .addCase(adminUpdateCategory.rejected, (state, action) => { state.error = action.payload; })
      .addCase(adminDeleteCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter(c => c.id !== action.payload.id);
      })
      .addCase(adminDeleteCategory.rejected, (state, action) => { state.error = action.payload; })

      // Admin Products
      .addCase(adminCreateProduct.fulfilled, (state, action) => { state.items.push(action.payload); })
      .addCase(adminCreateProduct.rejected, (state, action) => { state.error = action.payload; })
      .addCase(adminUpdateProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(adminUpdateProduct.rejected, (state, action) => { state.error = action.payload; })
      .addCase(adminDeleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(p => p.id !== action.payload.id);
      })
      .addCase(adminDeleteProduct.rejected, (state, action) => { state.error = action.payload; })
      .addCase(adminUpdateStock.fulfilled, (state, action) => {
        const idx = state.items.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(adminUpdateStock.rejected, (state, action) => { state.error = action.payload; });
  },
});

export const { setFilters } = productsSlice.actions;
export default productsSlice.reducer; 
