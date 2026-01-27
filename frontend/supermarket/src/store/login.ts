import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type User = {
    id: string;             
    full_name: string;
    email: string;
    role: "admin" | "customer";   
};

type AuthState = {
    id: string | null;
    user: User | null;
    isAuthenticated: boolean;
};

const initialState: AuthState = {
    id: null,
    user: null,
    isAuthenticated: false
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginSuccess(state, action: PayloadAction<{ user: User }>) {
            state.id = action.payload.user.id;
            state.user = action.payload.user;
            state.isAuthenticated = true;
        },
        
        logout(state) {
            state.id = null;
            state.user = null;
            state.isAuthenticated = false;
        }
    }
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
