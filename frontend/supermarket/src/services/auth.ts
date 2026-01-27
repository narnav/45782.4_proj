import type { RegisterForm } from "../models/register_model.ts";
import type { LoginForm } from "../models/login_model.ts";
import { api } from "./api";

class AuthService {
    async Login(user: LoginForm) {
        const response = await api.post("/login", { email: user.email, password: user.password });
        return response.data;
    }

    async Register(user: RegisterForm) {
        const response = await api.post("/register", { full_name: user.full_name, email: user.email, password: user.password, });
        return response.data;
    }
    
    async Logout() {
        const res = await api.post("/logout");
        return res.data;
    }
    
    async Me() {
        const res = await api.get("/me");
        return res.data;
    }

    async deleteUser(userId: string) {
        const res = await api.delete(`/users/${userId}`);
        return res.data;
    }
}

export const authService = new AuthService();