import React from "react";

export default function AdminProductForm({ categories, onSubmit, onCancel, initial }) {
  const [form, setForm] = React.useState({
    name: initial?.name || "",
    price: initial?.price ?? "",
    category_id: initial?.category_id || (categories[0]?.id || ""),
    stock_quantity: initial?.stock_quantity ?? "",
    image_url: initial?.image_url || "",
    description: initial?.description || "",
  });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      category_id: Number(form.category_id),
      stock_quantity: Number(form.stock_quantity),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
    };
    if (!payload.name || isNaN(payload.price) || isNaN(payload.stock_quantity) || !payload.category_id) return;
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="card" style={{ padding: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
        <input name="name" type="text" placeholder="Name" value={form.name} onChange={onChange} />
        <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={onChange} />
        <select name="category_id" value={form.category_id} onChange={onChange}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input name="stock_quantity" type="number" min="0" placeholder="Stock" value={form.stock_quantity} onChange={onChange} />
        <input name="image_url" type="text" placeholder="Image URL (optional)" value={form.image_url} onChange={onChange} />
      </div>
      <div className="mt-12">
        <textarea
          name="description"
          placeholder="Description (optional)"
          value={form.description}
          onChange={onChange}
          rows={3}
          style={{ width: "100%", border: "1px solid #d0d0d0", borderRadius: 6, padding: 8 }}
        />
      </div>
      <div className="mt-12" style={{ display: "flex", gap: 8 }}>
        <button className="btn" type="submit">{initial ? "Update" : "Create"}</button>
        {onCancel && <button className="btn" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
} 
