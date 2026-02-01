import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { apiRequest } from "../api/client";
import * as adminApi from "../api/admin";
import type { Category, Product, ProductsResponse, User } from "../types";

type AdminProps = {
  user: User | null;
};

export default function Admin({ user }: AdminProps) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productImageUrl, setProductImageUrl] = useState("");
  const [productCategory, setProductCategory] = useState<string>("");

  const categoriesUrl = "/api/categories";
  const productsUrl = "/api/products?page=1&page_size=100";

  const loadCategories = async () => {
    const data = await apiRequest<Category[]>(categoriesUrl);
    setCategories(data);
  };

  const loadProducts = async () => {
    const data = await apiRequest<ProductsResponse>(productsUrl);
    setProducts(data.items);
  };

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (user.role !== "admin") {
      navigate("/");
      return;
    }
    loadCategories().catch((err) => toast.error(err.message));
    loadProducts().catch((err) => toast.error(err.message));
  }, [user, navigate]);

  const handleCreateCategory = async () => {
    try {
      const category = await adminApi.createCategory(categoryName);
      setCategoryName("");
      await loadCategories();
      toast.success(`Created ${category.name}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleCreateProduct = async () => {
    if (!productCategory) return;
    try {
      await adminApi.createProduct({
        name: productName,
        description: productDescription,
        price: Number(productPrice),
        image_url: productImageUrl || undefined,
        category_id: productCategory,
      });
      setProductName("");
      setProductDescription("");
      setProductPrice("");
      setProductImageUrl("");
      setProductCategory("");
      await loadProducts();
      toast.success("Product created");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await adminApi.deleteCategory(id);
      await loadCategories();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await adminApi.deleteProduct(id);
      await loadProducts();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="display-6 mb-0">Admin Control</h1>
        <span className="badge text-bg-dark">Inventory</span>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h2 className="h5">Categories</h2>
              <div className="input-group mb-3">
                <input
                  className="form-control"
                  placeholder="Category name"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
                <button className="btn btn-dark" onClick={handleCreateCategory}>
                  Add
                </button>
              </div>
              <ul className="list-group list-group-flush">
                {categories.map((c) => (
                  <li
                    key={c.id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    {c.name}
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteCategory(c.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h2 className="h5">Products</h2>
              <div className="row g-2">
                <div className="col-md-6">
                  <input
                    className="form-control"
                    placeholder="Product name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <input
                    className="form-control"
                    placeholder="Price"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <input
                    className="form-control"
                    placeholder="Description"
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <input
                    className="form-control"
                    placeholder="Image URL"
                    value={productImageUrl}
                    onChange={(e) => setProductImageUrl(e.target.value)}
                  />
                </div>
                <div className="col-md-8">
                  <select
                    className="form-select"
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 d-grid">
                  <button className="btn btn-dark" onClick={handleCreateProduct}>
                    Create
                  </button>
                </div>
              </div>
              <div className="mt-4">
                <ul className="list-group">
                  {products.map((p) => (
                    <li
                      key={p.id}
                      className="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={
                            p.image_url ||
                            "/images/misc/no-image.webp"
                          }
                          alt={p.name}
                          className="rounded"
                          width={40}
                          height={40}
                          loading="lazy"
                          style={{ objectFit: "cover" }}
                        />
                        <span>
                          {p.name}{" "}
                          <span className="text-muted">${p.price.toFixed(2)}</span>
                        </span>
                      </div>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteProduct(p.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
