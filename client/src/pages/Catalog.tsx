import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { apiRequest } from "../api/client";
import type { Category, ProductsResponse, User } from "../types";

type CatalogProps = {
  user: User | null;
  onAddItem: (productId: string, quantity?: number) => Promise<void>;
};

export default function Catalog({ user, onAddItem }: CatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductsResponse | null>(null);
  const navigate = useNavigate();

  const buttonClass = (active: boolean) =>
    `btn btn-sm ${active ? "btn-dark" : "btn-outline-dark"}`;

  useEffect(() => {
    apiRequest<Category[]>("/api/categories")
      .then(setCategories)
      .catch((err) => toast.error(err.message));
  }, []);

  useEffect(() => {
    const query = new URLSearchParams({
      page: String(currentPage),
      page_size: String(pageSize),
    });
    if (selectedCategory) {
      query.set("category", selectedCategory);
    }
    apiRequest<ProductsResponse>(`/api/products?${query.toString()}`)
      .then(setProducts)
      .catch((err) => toast.error(err.message));
  }, [currentPage, pageSize, selectedCategory]);

  const totalPages = products
    ? Math.max(1, Math.ceil(products.total / products.page_size))
    : 1;
  const totalItems = products?.total ?? 0;
  const startIndex =
    products && products.total > 0
      ? (products.page - 1) * products.page_size + 1
      : 0;
  const endIndex = products
    ? Math.min(products.page * products.page_size, products.total)
    : 0;

  const handleAdd = async (productId: string) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    try {
      await onAddItem(productId, 1);
      toast.success("Added to cart");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="display-6 mb-0">Fresh picks</h1>
        <span className="text-muted">
          <i className="bi bi-lightning-charge me-1"></i>
          Updated daily
        </span>
      </div>
      <div className="d-flex flex-wrap gap-2 mb-4 align-items-center">
        <button
          className={buttonClass(!selectedCategory)}
          onClick={() => {
            setSelectedCategory(undefined);
            setCurrentPage(1);
          }}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={buttonClass(selectedCategory === c.id)}
            onClick={() => {
              setSelectedCategory(c.id);
              setCurrentPage(1);
            }}
          >
            {c.name}
          </button>
        ))}
        <div className="ms-auto d-flex align-items-center gap-2">
          <span className="text-muted small">Per page</span>
          <select
            className="form-select form-select-sm w-auto"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <span className="text-muted small">
          Showing {startIndex}-{endIndex} of {totalItems}
        </span>
        <div className="btn-group btn-group-sm">
          <button
            className="btn btn-outline-dark"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span className="btn btn-outline-dark disabled">
            {currentPage} / {totalPages}
          </span>
          <button
            className="btn btn-outline-dark"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
      <div className="row g-4">
        {(products?.items || []).map((p) => (
          <div key={p.id} className="col-md-6 col-lg-4">
            <div className="card h-100 shadow-sm border-0">
              <img
                src={p.image_url || "/images/misc/no-image.webp"}
                className="card-img-top"
                alt={p.name}
                loading="lazy"
              />
              <div className="card-body d-flex flex-column">
                <div className="mb-2 text-uppercase text-muted small">
                  {p.category?.name || "uncategorized"}
                </div>
                <h3 className="h5">{p.name}</h3>
                <p className="text-muted flex-grow-1">{p.description}</p>
                <div className="d-flex align-items-center justify-content-between mt-2">
                  <span className="fw-bold fs-5">${p.price.toFixed(2)}</span>
                  <div className="d-flex gap-2">
                    <Link
                      to={`/products/${p.id}`}
                      className="btn btn-outline-dark btn-sm"
                    >
                      <i className="bi bi-info-circle me-1"></i>
                      Details
                    </Link>
                    <button
                      className="btn btn-dark btn-sm"
                      onClick={() => handleAdd(p.id)}
                    >
                      <i className="bi bi-cart-plus me-1"></i>
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
