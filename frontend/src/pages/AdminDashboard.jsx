import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { fetchOrders, adminCancelOrder } from "../redux/slices/ordersSlice";
import {
  fetchCategories,
  fetchProducts,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminUpdateStock,
} from "../redux/slices/productsSlice";
import { fetchUsers, adminUpdateUser } from "../redux/slices/usersSlice";
import { setUser as setAuthUser } from "../redux/slices/authSlice";
import AdminCategoryForm from "../components/AdminCategoryForm";
import AdminProductForm from "../components/AdminProductForm";

function AdminUserRow({ user, onSave }) {
  const [name, setName] = useState(user.name || "");
  const [address, setAddress] = useState(user.address || "");
  const [balance, setBalance] = useState(user.balance ?? 0);
  const [role, setRole] = useState(user.role || "user");
  const dirty =
    name !== user.name ||
    (address || "") !== (user.address || "") ||
    Number(balance) !== Number(user.balance) ||
    role !== user.role;

  return (
    <div className="item-row" style={{ alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1 }}>
        <div className="bold">{user.email}</div>
        <div className="muted">ID: {user.id}</div>
      </div>
      <input type="text" style={{ width: 150 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
      <input type="text" style={{ width: 220 }} value={address || ""} onChange={(e) => setAddress(e.target.value)} placeholder="Address" />
      <input
        type="number"
        step="0.01"
        style={{ width: 110 }}
        value={balance}
        onChange={(e) => setBalance(e.target.value)}
        placeholder="Balance"
      />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="user">user</option>
        <option value="admin">admin</option>
      </select>
      <button className="btn" disabled={!dirty} onClick={() => onSave(user.id, { name, address, balance: Number(balance), role })}>
        Save
      </button>
    </div>
  );
}

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { user: authUser } = useSelector((s) => s.auth);
  const { items: orders } = useSelector((s) => s.orders);
  const { categories, items: products, error } = useSelector((s) => s.products);
  const { list: users, loading: usersLoading, error: usersError } = useSelector((s) => s.users);

  const [tab, setTab] = useState("orders");
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [stockEdit, setStockEdit] = useState({});

  useEffect(() => {
    if (authUser?.role === "admin") {
      dispatch(fetchOrders());
      dispatch(fetchCategories());
      dispatch(fetchProducts());
      dispatch(fetchUsers());
    }
  }, [dispatch, authUser?.role]);

  if (!authUser || authUser.role !== "admin") return <Navigate to="/" />;

  const onCreateCategory = (payload) =>
    dispatch(adminCreateCategory(payload)).unwrap().then(() => setEditingCategory(null)).catch(() => {});
  const onUpdateCategory = (id, payload) =>
    dispatch(adminUpdateCategory({ id, ...payload })).unwrap().then(() => setEditingCategory(null)).catch(() => {});
  const onDeleteCategory = (id) => dispatch(adminDeleteCategory({ id }));

  const onCreateProduct = (payload) =>
    dispatch(adminCreateProduct(payload)).unwrap().then(() => setEditingProduct(null)).catch(() => {});
  const onUpdateProduct = (id, payload) =>
    dispatch(adminUpdateProduct({ id, ...payload })).unwrap().then(() => setEditingProduct(null)).catch(() => {});
  const onDeleteProduct = (id) => dispatch(adminDeleteProduct({ id }));
  const onUpdateStock = (id) => {
    const qty = Number(stockEdit[id]);
    if (isNaN(qty) || qty < 0) return;
    dispatch(adminUpdateStock({ id, stock_quantity: qty }));
  };

  const onSaveUser = (id, data) => {
    dispatch(adminUpdateUser({ id, data }))
      .unwrap()
      .then((updated) => {
        // If the admin edited themselves, reflect changes in auth slice/localStorage
        if (updated.id === authUser.id) {
          dispatch(setAuthUser(updated));
        }
      })
      .catch(() => {});
  };

  return (
    <div className="container page-section">
      <h2>Admin</h2>
      {error && <div style={{ color: "red" }}>{error.message || "Error"}</div>}
      {usersError && <div style={{ color: "red" }}>{usersError.message || "Error"}</div>}

      <div className="mb-12" style={{ display: "flex", gap: 8 }}>
        <button className="btn" onClick={() => setTab("orders")}>Orders</button>
        <button className="btn" onClick={() => setTab("categories")}>Categories</button>
        <button className="btn" onClick={() => setTab("products")}>Products</button>
        <button className="btn" onClick={() => setTab("users")}>Users</button>
      </div>

      {/* Orders Tab (unchanged core) */}
      {tab === "orders" && (
        <div className="page-section">
          <h3>All Orders</h3>
          {orders.map((o) => (
            <div key={o.id} className="card" style={{ marginBottom: 8 }}>
              <div>
                <strong>#{o.id}</strong> | User: {o.user?.name} ({o.user?.email}) | Status: {o.status} | Total: ${o.total_amount.toFixed(2)}
              </div>
              <div className="mt-8">
                <button className="btn" disabled={o.status !== "completed"} onClick={() => dispatch(adminCancelOrder({ orderId: o.id }))}>
                  Cancel Order
                </button>
              </div>
              <div className="mt-8">
                <div className="muted">Items:</div>
                <ul>
                  {o.items.map((i) => (
                    <li key={i.id}>Product #{i.product_id} x {i.quantity} @ ${i.price_at_purchase.toFixed(2)}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categories Tab (unchanged core) */}
      {tab === "categories" && (
        <div className="page-section">
          <h3>Manage Categories</h3>
          <div className="mb-12">
            {!editingCategory ? (
              <AdminCategoryForm onSubmit={onCreateCategory} />
            ) : (
              <AdminCategoryForm
                initial={editingCategory}
                onSubmit={(payload) => onUpdateCategory(editingCategory.id, payload)}
                onCancel={() => setEditingCategory(null)}
              />
            )}
          </div>
          <div className="card">
            {categories.length === 0 ? (
              <div className="muted">No categories yet</div>
            ) : (
              categories.map((c) => (
                <div key={c.id} className="item-row">
                  <div><strong>{c.name}</strong></div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn" onClick={() => setEditingCategory(c)}>Edit</button>
                    <button className="btn" onClick={() => onDeleteCategory(c.id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Products Tab (unchanged core) */}
      {tab === "products" && (
        <div className="page-section">
          <h3>Manage Products</h3>
          <div className="mb-12">
            {!editingProduct ? (
              <AdminProductForm categories={categories} onSubmit={onCreateProduct} />
            ) : (
              <AdminProductForm
                categories={categories}
                initial={editingProduct}
                onSubmit={(payload) => onUpdateProduct(editingProduct.id, payload)}
                onCancel={() => setEditingProduct(null)}
              />
            )}
          </div>
          <div className="card">
            {products.length === 0 ? (
              <div className="muted">No products found</div>
            ) : (
              products.map((p) => (
                <div key={p.id} className="item-row" style={{ alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div className="bold">{p.name}</div>
                    <div className="muted">
                      Category: {categories.find(c => c.id === p.category_id)?.name || p.category_id} | Price: ${p.price.toFixed(2)}
                    </div>
                    <div className="mt-8" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span>Stock:</span>
                      <input
                        type="number"
                        min="0"
                        value={stockEdit[p.id] ?? p.stock_quantity}
                        onChange={(e) => setStockEdit((s) => ({ ...s, [p.id]: e.target.value }))}
                        style={{ width: 90 }}
                      />
                      <button className="btn" onClick={() => onUpdateStock(p.id)}>Update Stock</button>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn" onClick={() => setEditingProduct(p)}>Edit</button>
                    <button className="btn" onClick={() => onDeleteProduct(p.id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Users Tab (NEW) */}
      {tab === "users" && (
        <div className="page-section">
          <h3>Manage Users</h3>
          {usersLoading && <div>Loading users...</div>}
          <div className="card">
            {users.length === 0 ? (
              <div className="muted">No users</div>
            ) : (
              users.map((u) => (
                <AdminUserRow key={u.id} user={u} onSave={onSaveUser} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
} 
