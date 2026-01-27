import { useNavigate, NavLink } from "react-router-dom";
import notify from "../../services/toastConfig.ts";
import "./auth.css";
import { useForm } from "react-hook-form";
import type { LoginForm } from "../../models/login_model.ts";
import { authService } from "../../services/auth.ts";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../store/login.ts";
import cartService from "../../services/card.ts";
import { replaceCart } from "../../store/cartSlice.ts";
import type { CartModel, CartItemModel } from "../../models/cart_model.ts";

const Login = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { register, handleSubmit, formState } = useForm<LoginForm>({ mode: "all" });

    async function loginUser(data: LoginForm) {
        try {
            const res = await authService.Login(data);
            dispatch(loginSuccess({ user: res.user ?? res }));
            try {
                const cart = (await cartService.syncAndFetchMergedCart()) as CartModel;
                dispatch(replaceCart((cart.items ?? []).map((it: CartItemModel) => ({
                    productId: String(it.product_id),
                    qty: it.quantity,
                }))));
            } catch { }
            notify.success("התחברת בהצלחה");
            navigate('/');
        } catch (err: any) {
            const msg = "שם משתמש או סיסמא לא נכונים";
            notify.error(msg);
        }
    }

    return (
        <div className="auth-wrap" dir="rtl">
            <div className="auth-card">
                <div className="auth-header">
                    <h2 className="auth-title">התחברות</h2>
                    <div className="auth-subtitle">ברוך הבא! התחבר כדי להמשיך</div>
                </div>

                <form className="auth-form" onSubmit={handleSubmit(loginUser)}>
                    <label className="auth-label">אימייל</label>
                    <input
                        className="auth-input"
                        type="email"
                        placeholder="name@example.com"
                        autoComplete="email"
                        {...register("email", {
                            required: { value: true, message: "נא למלא אימייל" },
                        })}
                    />
                    {formState.errors.email && (
                        <div className="auth-error">{formState.errors.email.message}</div>
                    )}

                    <label className="auth-label">סיסמה</label>
                    <input
                        className="auth-input"
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        {...register("password", {
                            required: { value: true, message: "נא למלא סיסמה" },
                        })}
                    />
                    {formState.errors.password && (
                        <div className="auth-error">{formState.errors.password.message}</div>
                    )}

                    <div className="auth-actions">
                        <button className="auth-btn primary" disabled={!formState.isValid} type="submit">
                            התחבר
                        </button>
                        <button type="button" className="auth-btn secondary" onClick={() => navigate(-1)}>
                            חזרה
                        </button>
                    </div>

                    <div className="auth-footer">
                        אין לך משתמש?
                        <NavLink className="auth-link" to="/register">
                            הרשמה
                        </NavLink>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;