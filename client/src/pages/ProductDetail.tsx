import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { apiRequest } from "../api/client";
import type { Product, User } from "../types";

type ProductDetailProps = {
  user: User | null;
  onAddItem: (productId: string, quantity?: number) => Promise<void>;
};

export default function ProductDetail({ user, onAddItem }: ProductDetailProps) {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<Product>(`/api/products/${id}`)
      .then(setProduct)
      .catch((err) => toast.error(err.message));
  }, [id]);

  const handleAdd = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!product) return;
    try {
      await onAddItem(product.id, 1);
      toast.success("Added to cart");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (!product) return <div>Loading...</div>;

  return (
    <section>
      <div className="row align-items-center g-4">
        <div className="col-md-7">
          <div className="badge text-bg-light mb-3 text-uppercase">
            {product.category?.name || "uncategorized"}
          </div>
          <h1 className="display-6">{product.name}</h1>
          <p className="text-muted">{product.description}</p>
          <div className="d-flex align-items-center gap-3">
            <span className="fs-3 fw-bold">${product.price.toFixed(2)}</span>
            <button className="btn btn-dark" onClick={handleAdd}>
              <i className="bi bi-cart-plus me-2"></i>
              Add to cart
            </button>
          </div>
        </div>
        <div className="col-md-5">
          <img
            src={
              product.image_url ||
              "/images/misc/no-image.webp"
            }
            className="img-fluid rounded-4 shadow-sm mb-3"
            alt={product.name}
            loading="lazy"
          />
          <div className="detail-card p-4">
            <h3 className="h6 text-uppercase text-muted">Why you will love it</h3>
            <ul className="mt-3">
              <li>Fresh stock and daily rotation</li>
              <li>Carefully curated suppliers</li>
              <li>Great value for everyday baskets</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
