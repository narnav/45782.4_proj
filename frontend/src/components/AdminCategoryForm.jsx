import React from "react";

export default function AdminCategoryForm({ onSubmit, onCancel, initial }) {
  const [name, setName] = React.useState(initial?.name || "");

  const submit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit({ name: trimmed });
  };

  return (
    <form onSubmit={submit} className="card" style={{ padding: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn" type="submit">{initial ? "Update" : "Create"}</button>
        {onCancel && (
          <button className="btn" type="button" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
} 
