import React, { useEffect } from "react";
import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchCategories, fetchProducts, setFilters } from "./redux/slices/productsSlice";
import { fetchCart, addToCart, updateCartItem, deleteCartItem, emptyCart, checkout } from "./redux/slices/cartSlice";
import { loginUser, registerUser, updateProfile, logout, setUser as setAuthUser } from "./redux/slices/authSlice";
import { fetchOrders, adminCancelOrder } from "./redux/slices/ordersSlice";
import { adminUpdateUser } from "./redux/slices/usersSlice";

import AdminDashboard from "./pages/AdminDashboard";

import "./styles/base.css";
import "./styles/layout.css";
import "./styles/cards.css";

function Navbar() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };
  return (
    <nav className="navbar">
      <div className="container navbar-inner three-cols">
        {/* Left: navigation buttons */}
        <div className="nav-left">
          <Link className="btn" to="/">Browse</Link>
          <Link className="btn" to="/cart">Cart</Link>
          <Link className="btn" to="/orders">Orders</Link>
          {user?.role === "admin" && <Link className="btn" to="/admin">Admin</Link>}
        </div>

        {/* Center: user balance */}
        <div className="nav-center">
          {user && (
            <span className="navbar-balance">
              Balance: ${Number(user.balance ?? 0).toFixed(2)}
            </span>
          )}
        </div>

        {/* Right: greeting + Logout OR Login/Register */}
        <div className="nav-right">
          {user ? (
            <>
              <span className="muted">Hi, {user.name}</span>
              <button className="btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn" to="/login">Login</Link>
              <Link className="btn" to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function BrowsePage() {
  const dispatch = useDispatch();
  const { categories, items, filters } = useSelector((s) => s.products);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category_id) params.category_id = filters.category_id;
    if (filters.sort) params.sort = filters.sort;
    dispatch(fetchProducts(params));
  }, [dispatch, filters]);

  const addItem = (productId) => {
    if (!user) {
      alert("Login to add to cart");
      return;
    }
    dispatch(addToCart({ product_id: productId, quantity: 1}))
      .unwrap()
      .then(() => {
        dispatch(fetchCart())
      })
      .catch((e) => {
        alert(e?.message || "Failed to add to cart" );
      });
  };

  return (
    <div style={{ padding: "10px" }}>
      <h2>Products</h2>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
        />
        <select onChange={(e) => dispatch(setFilters({ category_id: e.target.value || null }))}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={filters.sort} onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}>
          <option value="name">Name ↑</option>
          <option value="-name">Name ↓</option>
          <option value="price">Price ↑</option>
          <option value="-price">Price ↓</option>
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginTop: "10px" }}>
        {items.map((p) => (
          <div className="card" key={p.id} style={{ border: "1px solid #ccc", padding: "10px" }}>
            <div style={{ fontWeight: "bold" }}>{p.name}</div>
            <div>Category: {p.category_name}</div>
            <div>Price: ${p.price.toFixed(2)}</div>
            <div>Stock: {p.stock_quantity}</div>
            <button className="btn" onClick={() => addItem(p.id)}>
              Add to cart<br/>
              (set qty in cart page)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoginPage() {
  const dispatch = useDispatch();
  const { loading, error, token } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  useEffect(() => {
    if (token) navigate("/");
  }, [token, navigate]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password })).unwrap()
      .then(() => navigate("/"))
      .catch(() => {});
  };

  return (
    <div style={{ padding: "10px" }}>
      <h2>Login</h2>
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      <form onSubmit={submit}>
        <div>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn" disabled={loading} type="submit">Login</button>
      </form>
    </div>
  );
}

function RegisterPage() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [address, setAddress] = React.useState("");

  const submit = (e) => {
    e.preventDefault();
    dispatch(registerUser({ name, email, password, address })).unwrap()
      .then(() => navigate("/login"))
      .catch(() => {});
  };

  return (
    <div style={{ padding: "10px" }}>
      <h2>Register</h2>
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      <form onSubmit={submit}>
        <div><input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <div><input type="text" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
        <button className="btn" disabled={loading} type="submit">Register</button>
      </form>
    </div>
  );
}

function CartPage() {
  const dispatch = useDispatch();
  const { items, total, loading, error } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const updateQty = (id, quantity) => {
    const q = Math.max(1, parseInt(quantity || "1", 10));
    dispatch(updateCartItem({ id, quantity: q }));
  };

  const removeItem = (id) => dispatch(deleteCartItem(id));

  const doCheckout = () => {
    if (!user) {
      alert("Login required");
      return;
    }
    dispatch(checkout())
      .unwrap()
      .then(() => {
        // Update local auth user balance so navbar reflects the change immediately
        const newBalance = Number((Number(user.balance || 0) - Number(total || 0)).toFixed(2));
        dispatch(setAuthUser({ ...user, balance: newBalance }));
        alert("Order completed!");
      })
      .catch((e) => {
        alert(e?.message || "Checkout failed");
      });
  };

  return (
    <div className="container page-section">
      <h2>Cart</h2>
      {loading && "Loading..."}
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      {items.length === 0 ? (
        <div>Your cart is empty</div>
      ) : (
        <div>
          {items.map((i) => (
            <div key={i.id} className="item-row">
              <div>{i.product.name} - ${i.product.price.toFixed(2)}</div>
              <div>
                Qty:
                <input
                  type="number"
                  min="1"
                  value={i.quantity}
                  onChange={(e) => updateQty(i.id, e.target.value)}
                  style={{ width: 60, marginLeft: 6 }}
                />
                <button className="btn" onClick={() => removeItem(i.id)} style={{ marginLeft: 8 }}>
                  Remove
                </button>
              </div>
              <div>Subtotal: ${i.subtotal.toFixed(2)}</div>
            </div>
          ))}
          <h3>Total: ${total.toFixed(2)}</h3>
          <div>Wallet Balance: ${user?.balance?.toFixed(2)}</div>
          <button className="btn" onClick={() => dispatch(emptyCart())}>Empty Cart</button>
          <button className="btn" onClick={doCheckout}>Checkout</button>
        </div>
      )}
    </div>
  );
}

function ProfilePage() {
  const dispatch = useDispatch();
  const { user, error } = useSelector((s) => s.auth);
  const [name, setName] = React.useState(user?.name || "");
  const [address, setAddress] = React.useState(user?.address || "");
  const [addAmount, setAddAmount] = React.useState("");

  const submit = (e) => {
    e.preventDefault();
    dispatch(updateProfile({ name, address }));
  };

  const addToBalance = () => {
    const inc = Number(addAmount);
    if (isNaN(inc) || inc <= 0) return;
    if (user?.role !== "admin") {
      alert("Only admins can adjust balances in this demo. Please ask an admin.");
      return;
    }
    const newBalance = Number((user.balance + inc).toFixed(2));
    dispatch(adminUpdateUser({ id: user.id, data: { balance: newBalance } }))
      .unwrap()
      .then((updated) => {
        dispatch(setAuthUser(updated));
        setAddAmount("");
      })
      .catch(() => {});
  };

  return (
    <div className="container page-section">
      <h2>Profile</h2>
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      <form onSubmit={submit} className="card" style={{ padding: 12, marginBottom: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="mt-12">
          <button className="btn" type="submit">Save</button>
        </div>
      </form>

      <div className="card" style={{ padding: 12 }}>
        <div className="bold">Balance</div>
        <div className="mt-8">Current: ${Number(user?.balance || 0).toFixed(2)}</div>
        <div className="mt-8" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount to add"
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            style={{ width: 180 }}
          />
          <button className="btn" onClick={addToBalance}>Add to balance</button>
          {user?.role !== "admin" && (
            <div className="muted">Note: Only admins can adjust balances in this demo.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrdersHistoryPage() {
  const dispatch = useDispatch();
  const { items: orders, loading, error } = useSelector((s) => s.orders);
  const { items: products } = useSelector((s) => s.products); // products list from store

  React.useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchProducts());
  }, [dispatch]);

  const productNameById = React.useMemo(() => {
    const map = {};
    for (const p of products || []) {
      map[p.id] = p.name;
    }
    return map;
  }, [products]);

  return (
    <div className="container page-section">
      <h2>Orders</h2>
      {loading && "Loading..."}
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      {orders.length === 0 ? (
        <div>No orders yet</div>
      ) : (
        orders.map((o) => (
          <div key={o.id} className="card" style={{ marginBottom: "8px" }}>
            <div>ID: {o.id} | Status: {o.status} | Total: ${o.total_amount.toFixed(2)}</div>
            <div className="mt-8">Items:</div>
            <ul className="mt-8">
              {o.items.map((i) => {
                const name = productNameById[i.product_id] || `Product #${i.product_id}`;
                return (
                  <li key={i.id}>
                    {name} × {i.quantity} @ ${i.price_at_purchase.toFixed(2)}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

function AdminDashboardPage() {
  const dispatch = useDispatch();
  const { items } = useSelector((s) => s.orders);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchOrders()); // As admin, same endpoint returns all
  }, [dispatch]);

  if (!user || user.role !== "admin") return <Navigate to="/" />;

  const cancel = (id) => dispatch(adminCancelOrder({ orderId: id }));

  return (
    <div style={{ padding: "10px" }}>
      <h2>Admin Dashboard</h2>
      <h3>All Orders</h3>
      {items.map((o) => (
        <div key={o.id} style={{ border: "1px solid #ddd", padding: "10px", marginBottom: "8px" }}>
          <div>ID: {o.id} | User: {o.user?.name} ({o.user?.email}) | Status: {o.status} | Total: ${o.total_amount.toFixed(2)}</div>
          <button disabled={o.status !== "completed"} onClick={() => cancel(o.id)}>
            Cancel Order
          </button>
        </div>
      ))}
      <p>Note: Admin product/category management not fully visualized here; focus is on core flows per spec.</p>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token } = useSelector((s) => s.auth);
  if (!token) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<BrowsePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersHistoryPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      </Routes>
    </div>
  );
} 
