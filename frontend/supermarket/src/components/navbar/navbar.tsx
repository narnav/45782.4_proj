import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import "./navbar.css";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../../store/store";
import { logout } from "../../store/login";
import { authService } from "../../services/auth";
import notify from "../../services/toastConfig";
import { useAdmin } from "../../hook/useAdmin";

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const [search, setSearch] = useState("");
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
    const totalQty = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.qty, 0));
    const isAdmin = useAdmin();

    const onSearchSubmit = (e: any) => {
        e.preventDefault();

        const q = search.trim();
        navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
    };

    useEffect(() => {
        if (location.pathname !== "/") return;
        const timer = setTimeout(() => {
            const q = search.trim();

            if (q) {
                navigate(`/?q=${encodeURIComponent(q)}`, { replace: true });
            } else {
                navigate("/", { replace: true });
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [search, navigate, location.pathname]);

    const handleLogout = async () => {
        try {
            await authService.Logout();
            notify.success("התנתקת בהצלחה");
        } catch (e) {
            notify.error("שגיאה בהתנתקות");
        } finally {
            dispatch(logout());
            navigate("/");
        }
    };

    return (
        <nav className="navbar-wrapper" dir="rtl">
            <div className="navbar-container">
                <div className="brand" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
                    <span className="brand-icon">🛒</span>
                    <span className="brand-text">
                        Fresh<span className="green-text">Market</span>
                    </span>
                </div>

                <div className="auth-buttons">
                    {isAuthenticated ? (
                        <>
                            <span className="user-greeting">
                                שלום {user?.full_name ?? ""}
                            </span>
                            <button className="logout-btn" onClick={handleLogout}>
                                יציאה ➜
                            </button>
                        </>
                    ) : (
                        <>
                            <button className="auth-btn ghost" onClick={() => navigate("/login")}>
                                התחברות
                            </button>

                            <button className="auth-btn primary" onClick={() => navigate("/register")}>
                                הרשמה
                            </button>
                        </>
                    )}
                </div>

                <form className="search-bar" onSubmit={onSearchSubmit}>
                    <input
                        type="text"
                        placeholder="חפש מוצר (חלב, ביצים...)"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button className="search-btn" type="submit">
                        חפש
                    </button>
                </form>

                <div className="nav-items">
                    {isAdmin && (
                        <div className="nav-item admin-panel-btn">
                            <NavLink to={'/admin'}>
                                <span>ניהול מערכת ⚙️</span>
                            </NavLink>
                        </div>
                    )}

                    <div className="nav-item">
                        <NavLink to={'/order-history'}>
                            <span>הזמנות 🧾</span>
                        </NavLink>
                    </div>

                    <div className="nav-item cart">
                        <NavLink to={'/cart'}>
                            <span className="cart-icon">🛒</span>
                            <span className="cart-count">{totalQty}</span>
                        </NavLink>
                    </div>
                </div>

            </div>
        </nav >
    );
};

export default Navbar;