import { useForm } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import type { RegisterForm } from "../../models/register_model";
import notify from "../../services/toastConfig";
import { authService } from "../../services/auth";

const Register = () => {
    const navigate = useNavigate();
    const { register, handleSubmit, formState } = useForm<RegisterForm>({ mode: "all" });

    async function createUser(data: RegisterForm) {
        if (data.password !== data.confirm) {
            notify.error("הסיסמאות לא תואמות");
            return;
        }

        try {
            authService.Register(data);
            notify.success("נרשמת בהצלחה");
            navigate("/login");
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || "שגיאה בהרשמה";
            notify.error(msg);
        }
    }

    return (
        <div className="auth-wrap" dir="rtl">
            <div className="auth-card">
                <div className="auth-header">
                    <h2 className="auth-title">הרשמה</h2>
                    <div className="auth-subtitle">צור חשבון חדש תוך דקה</div>
                </div>

                <form className="auth-form" onSubmit={handleSubmit(createUser)}>

                    <label className="auth-label">שם מלא</label>
                    <input
                        className="auth-input"
                        type="text"
                        placeholder="ישראל ישראלי"
                        {...register("full_name", {
                            required: { value: true, message: "נא למלא שם מלא" }
                        })}
                    />
                    {formState.errors.full_name &&
                        <div className="auth-error">
                            {formState.errors.full_name.message}
                        </div>
                    }

                    <label className="auth-label">אימייל</label>
                    <input
                        className="auth-input"
                        type="email"
                        placeholder="name@example.com"
                        {...register("email", {
                            required: { value: true, message: "נא למלא אימייל" }
                        })}
                    />
                    {formState.errors.email &&
                        <div className="auth-error">
                            {formState.errors.email.message}
                        </div>
                    }

                    <label className="auth-label">סיסמה</label>
                    <input
                        className="auth-input"
                        type="password"
                        placeholder="לפחות 6 תווים"
                        {...register("password", {
                            required: { value: true, message: "נא למלא סיסמה" },
                            minLength: { value: 6, message: "סיסמה חייבת לפחות 6 תווים" }
                        })}
                    />
                    {formState.errors.password &&
                        <div className="auth-error">
                            {formState.errors.password.message}
                        </div>
                    }

                    <label className="auth-label">אימות סיסמה</label>
                    <input
                        className="auth-input"
                        type="password"
                        placeholder="חזור על הסיסמה"
                        {...register("confirm", {
                            required: { value: true, message: "נא לאמת סיסמה" }
                        })}
                    />
                    {formState.errors.confirm &&
                        <div className="auth-error">
                            {formState.errors.confirm.message}
                        </div>
                    }

                    <button
                        className="auth-btn primary"
                        disabled={!formState.isValid}
                        type="submit"
                    >
                        הרשמה
                    </button>
                    
                    <button type="button" className="auth-btn secondary" onClick={() => navigate(-1)}>
                        חזרה
                    </button>

                    <div className="auth-footer">
                        כבר יש לך משתמש?
                        <NavLink className="auth-link" to="/login">
                            התחברות
                        </NavLink>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default Register;
