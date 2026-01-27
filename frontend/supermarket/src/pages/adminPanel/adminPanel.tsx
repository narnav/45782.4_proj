import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "../../hook/useAdmin";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import notify from "../../services/toastConfig";
import "./adminPanel.css";
import { productService } from "../../services/product";
import { useSelector } from "react-redux";
import { authService } from "../../services/auth";

function AdminPanel() {
    const isAdmin = useAdmin();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("dashboard");
    const [users, setUsers] = useState<any[]>([]);
    const [orders, setOrders] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const user = useSelector((state: any) => state.auth.user);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    const [newProduct, setNewProduct] = useState({
        name: "",
        description: "",
        price: "",
        image_url: "",
        category: ""
    });

    useEffect(() => {
        if (isAdmin) {
            loadData();
        }
    }, [isAdmin]);

    async function loadData() {
        setLoading(true);
        try {
            const usersRes = await api.get("/users");
            setUsers(usersRes.data);

            const ordersRes = await api.get("/admin/orders");
            setOrders(ordersRes.data);

            const productsRes = await api.get("/products");
            const prods = Array.isArray(productsRes.data) ? productsRes.data : productsRes.data?.items ?? [];
            setProducts(prods);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    const stats = useMemo(() => {
        const totalUsers = users.length;

        const todayStr = new Date().toDateString();
        const ordersToday = orders.filter(o => new Date(o.created_at).toDateString() === todayStr).length;

        const totalRevenue = orders.reduce((acc, curr) => {
            if (curr.payment_status === 'paid') {
                return acc + (Number(curr.total) || 0);
            }
            return acc;
        }, 0);

        return { totalUsers, ordersToday, totalRevenue };
    }, [users, orders]);

    async function handleAddProduct() {
        if (!newProduct.name || !newProduct.price || !newProduct.category) {
            notify.error("נא למלא שדות חובה");
            return;
        }
        try {
            await productService.addProduct(newProduct);
            notify.success("מוצר נוסף בהצלחה!");
            setNewProduct({ name: "", description: "", price: "", image_url: "", category: "" });
            loadData();
        } catch (e) {
            notify.error("שגיאה בהוספת מוצר");
        }
    }

    async function handleDeleteUser(userId: string) {
        if (String(user?._id) === String(userId)) {
            notify.error("😘לא ניתן למחוק את עצמך");
            return;
        }
        if (!window.confirm("האם אתה בטוח שברצונך למחוק משתמש זה?")) return;
        try {
            await authService.deleteUser(userId);
            notify.success("משתמש נמחק");
            loadData();
        } catch (e) {
            notify.error("שגיאה במחיקת משתמש");
        }
    }

    async function handleDeleteProduct(productId: string) {
        if (!window.confirm("האם אתה בטוח שברצונך למחוק מוצר זה?")) return;
        try {
            await productService.deleteProduct(productId);
            notify.success("מוצר נמחק בהצלחה");
            loadData();
        } catch (e) {
            notify.error("שגיאה במחיקת מוצר");
        }
    }
    if (!isAdmin) {
        return (
            <div className="admin-denied">
                <div className="admin-denied-content">
                    <h1>⛔ אין גישה</h1>
                    <p>עמוד זה מיועד למנהלי המערכת בלבד.</p>
                    <button onClick={() => navigate("/")} className="admin-back-home-btn">חזרה לאתר</button>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-layout" dir="rtl">
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <h2>Admin Panel</h2>
                </div>
                <nav className="admin-sidebar-nav">
                    <button
                        className={`admin-nav-item ${activeTab === "dashboard" ? "admin-active" : ""}`}
                        onClick={() => setActiveTab("dashboard")}
                    >
                        📊 דאשבורד
                    </button>
                    <button
                        className={`admin-nav-item ${activeTab === "products" ? "admin-active" : ""}`}
                        onClick={() => setActiveTab("products")}
                    >
                        🛍️ ניהול מוצרים
                    </button>
                    <button
                        className={`admin-nav-item ${activeTab === "add-product" ? "admin-active" : ""}`}
                        onClick={() => setActiveTab("add-product")}
                    >
                        ➕ הוספת מוצר
                    </button>
                    <button
                        className={`admin-nav-item ${activeTab === "users" ? "admin-active" : ""}`}
                        onClick={() => setActiveTab("users")}
                    >
                        👥 ניהול משתמשים
                    </button>
                    <button
                        className={`admin-nav-item ${activeTab === "orders" ? "admin-active" : ""}`}
                        onClick={() => setActiveTab("orders")}
                    >
                        📦 היסטוריית הזמנות
                    </button>
                </nav>
                <div className="admin-sidebar-footer">
                    <button className="admin-logout-btn" onClick={() => navigate("/")}>יציאה</button>
                </div>
            </aside>

            <main className="admin-content">
                <header className="admin-header">
                    <h3>ממשק ניהול</h3>
                    <div className="admin-user-info">
                        <span>Admin</span>
                        <div className="admin-avatar">A</div>
                    </div>
                </header>

                <div className="admin-content-body">
                    {loading ? (
                        <div className="admin-loading-container">
                            <div className="admin-spinner"></div>
                            <p>טוען נתונים...</p>
                        </div>
                    ) : (
                        <>
                            {activeTab === "dashboard" && (
                                <div className="admin-dashboard-view">
                                    <div className="admin-stats-grid">
                                        <div className="admin-stat-card">
                                            <h3>סה״כ משתמשים</h3>
                                            <p className="admin-stat-number">{stats.totalUsers}</p>
                                        </div>
                                        <div className="admin-stat-card">
                                            <h3>הזמנות היום</h3>
                                            <p className="admin-stat-number">{stats.ordersToday}</p>
                                        </div>
                                        <div className="admin-stat-card">
                                            <h3>כל ההכנסות</h3>
                                            <p className="admin-stat-number">₪{stats.totalRevenue.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "products" && (
                                <div className="admin-table-wrapper">
                                    <h2>ניהול מוצרים</h2>
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>תמונה</th>
                                                <th>שם המוצר</th>
                                                <th>קטגוריה</th>
                                                <th>מחיר</th>
                                                <th>פעולות</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {products.map((p: any) => (
                                                <tr key={p._id || p.id}>
                                                    <td>
                                                        <img 
                                                            src={p.image_url} 
                                                            alt={p.name} 
                                                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }} 
                                                        />
                                                    </td>
                                                    <td>{p.name}</td>
                                                    <td>{p.category}</td>
                                                    <td>₪{Number(p.price).toFixed(2)}</td>
                                                    <td>
                                                        <button
                                                            className="admin-action-btn admin-btn-delete"
                                                            onClick={() => handleDeleteProduct(p._id || p.id)}
                                                        >
                                                            מחק
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {activeTab === "add-product" && (
                                <div className="admin-form-container">
                                    <h2>הוספת מוצר חדש</h2>
                                    <form className="admin-form" onSubmit={(e) => e.preventDefault()}>
                                        <div className="admin-form-group">
                                            <label>שם המוצר</label>
                                            <input
                                                type="text"
                                                placeholder="לדוגמה: חלב תנובה 3%"
                                                value={newProduct.name}
                                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                            />
                                        </div>

                                        <div className="admin-form-group">
                                            <label>תיאור</label>
                                            <input
                                                type="text"
                                                placeholder="לדוגמה: קרטון 1 ליטר"
                                                value={newProduct.description}
                                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                            />
                                        </div>

                                        <div className="admin-form-row">
                                            <div className="admin-form-group">
                                                <label>מחיר (₪)</label>
                                                <input
                                                    type="number"
                                                    placeholder="0.00"
                                                    value={newProduct.price}
                                                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                                />
                                            </div>
                                            <div className="admin-form-group">
                                                <label>קטגוריה</label>
                                                <select
                                                    value={newProduct.category}
                                                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                                >
                                                    <option value="">בחר קטגוריה...</option>
                                                    <option value="מוצרי חלב">מוצרי חלב</option>
                                                    <option value="ירקות ופירות">ירקות ופירות</option>
                                                    <option value="בשר ועוף">בשר ועוף</option>
                                                    <option value="משקאות">משקאות</option>
                                                    <option value="קפואים">קפואים</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="admin-form-group">
                                            <label>קישור לתמונה (URL)</label>
                                            <input
                                                type="text"
                                                placeholder="https://example.com/image.png"
                                                value={newProduct.image_url}
                                                onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                                            />
                                            {newProduct.image_url && (
                                                <div className="admin-img-preview">
                                                    <img src={newProduct.image_url} alt="Preview" />
                                                </div>
                                            )}
                                        </div>

                                        <button className="admin-submit-btn" onClick={handleAddProduct}>שמור מוצר</button>
                                    </form>
                                </div>
                            )}

                            {activeTab === "users" && (
                                <div className="admin-table-wrapper">
                                    <h2>ניהול משתמשים</h2>
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>מזהה</th>
                                                <th>שם מלא</th>
                                                <th>אימייל</th>
                                                <th>תפקיד</th>
                                                <th>סטטוס</th>
                                                <th>פעולות</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u: any) => (
                                                <tr key={u._id || u.id}>
                                                    <td>{String(u._id || u.id).slice(-6)}...</td>
                                                    <td>{u.full_name}</td>
                                                    <td>{u.email}</td>
                                                    <td>{u.role}</td>
                                                    <td>
                                                        <span className={`admin-badge ${u.is_active ? 'admin-badge-active' : 'admin-badge-warning'}`}>
                                                            {u.is_active ? 'פעיל' : 'לא פעיל'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="admin-action-btn admin-btn-delete"
                                                            onClick={() => handleDeleteUser(u._id || u.id)}
                                                        >
                                                            מחק
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {activeTab === "orders" && (
                                <div className="admin-table-wrapper">
                                    <h2>היסטוריית הזמנות</h2>
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>מס׳ הזמנה</th>
                                                <th>מזהה לקוח</th>
                                                <th>תאריך</th>
                                                <th>סה״כ לתשלום</th>
                                                <th>סטטוס</th>
                                                <th>פרטים</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((o: any) => (
                                                <tr key={o.id || o._id}>
                                                    <td>#{String(o.id || o._id).slice(-6)}</td>
                                                    <td>{String(o.user_id).slice(-6)}...</td>
                                                    <td>{new Date(o.created_at).toLocaleDateString("he-IL")}</td>
                                                    <td>₪{Number(o.total).toFixed(2)}</td>
                                                    <td>
                                                        <span className={`admin-badge ${o.payment_status === 'paid' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                                                            {o.payment_status === 'paid' ? 'שולם' : 'ממתין'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button 
                                                            className="admin-action-btn admin-btn-view"
                                                            onClick={() => setSelectedOrder(o)}
                                                        >
                                                            צפה
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {selectedOrder && (
                <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>פרטי הזמנה #{String(selectedOrder.id || selectedOrder._id).slice(-6)}</h3>
                            <button className="admin-modal-close-btn" onClick={() => setSelectedOrder(null)}>×</button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="order-info-grid">
                                <p><strong>תאריך:</strong> {new Date(selectedOrder.created_at).toLocaleDateString("he-IL") + " " + new Date(selectedOrder.created_at).toLocaleTimeString("he-IL")}</p>
                                <p><strong>מזהה לקוח:</strong> {String(selectedOrder.user_id)}</p>
                                <p><strong>אמצעי תשלום:</strong> {selectedOrder.payment_method || 'לא צוין'}</p>
                                <p><strong>סטטוס תשלום:</strong> 
                                    <span className={`admin-badge ${selectedOrder.payment_status === 'paid' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                                        {selectedOrder.payment_status === 'paid' ? 'שולם' : 'ממתין'}
                                    </span>
                                </p>
                            </div>

                            <h4>פריטים בהזמנה:</h4>
                            <div className="order-items-list">
                                {selectedOrder.items?.map((item: any, index: number) => (
                                    <div key={index} className="order-item-row">
                                        <img src={item.image_url || 'https://placehold.co/50'} alt={item.product_name_snapshot} className="order-item-img" />
                                        <div className="order-item-details">
                                            <span className="item-name">{item.product_name_snapshot}</span>
                                            <span className="item-qty">כמות: {item.quantity}</span>
                                        </div>
                                        <span className="item-price">₪{Number(item.line_total).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="admin-modal-footer">
                                 <h3>סה״כ לתשלום: ₪{Number(selectedOrder.total).toFixed(2)}</h3>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminPanel;