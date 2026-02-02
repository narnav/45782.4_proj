import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchUsers = createAsyncThunk("users/fetchUsers", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/users");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: "Failed to load users" });
  }
});

export const adminUpdateUser = createAsyncThunk(
  "users/adminUpdateUser",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/users/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to update user" });
    }
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchUsers.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchUsers.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(adminUpdateUser.fulfilled, (state, action) => {
        const idx = state.list.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(adminUpdateUser.rejected, (state, action) => { state.error = action.payload; });
  },
});

export default usersSlice.reducer; 
