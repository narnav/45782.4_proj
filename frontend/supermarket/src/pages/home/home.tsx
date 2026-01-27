import { useEffect, useMemo, useState } from "react";
import ProductCard from "../../components/product-card/productCardComponent";
import type { Product } from "../../models/product_model";
import { NavLink, useSearchParams } from "react-router-dom";
import "./home.css";
import { productService } from "../../services/product";

const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["all"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    productService
      .get_categories()
      .then((cats) => setCategories(["all", ...(cats || [])]))
      .catch(() => setCategories(["all"]));
  }, []);

  useEffect(() => {
    setLoading(true);
    productService
      .get_products(selectedCategory)
      .then((list: any) => {
        const arr = Array.isArray(list) ? list : (list?.items || list?.products || []);
        setProducts(arr);
        setError("");
      })
      .catch((e: any) => setError(e?.message || "שגיאה בטעינת מוצרים"))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    if (!q) return products as any[];

    return (products as any[]).filter((p) => {
      const name = (p.name || p.title || "").toLowerCase();
      const desc = (p.description || p.desc || "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [products, q]);

  return (
    <div className="home-wrap" dir="rtl">
      <div className="home-header">
        <div className="home-header-text">
          <h2 className="home-title">המוצרים שלנו</h2>
          <div className="home-subtitle">סנן לפי קטגוריה ובחר מוצרים</div>
        </div>

        <div className="home-filters">
          <select
            className="home-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "כל הקטגוריות" : c}
              </option>
            ))}
          </select>

          <button
            className="home-btn"
            onClick={() => setSelectedCategory("all")}
            disabled={selectedCategory === "all"}
          >
            הצג הכל
          </button>
        </div>
      </div>

      {loading ? <div className="home-state">טוען מוצרים...</div> : null}
      {!loading && error ? <div className="home-state error">{error}</div> : null}

      {!loading && !error ? (
        <>
          <div className="home-results">
            נמצאו <strong>{filteredProducts.length}</strong> מוצרים
            {selectedCategory !== "all" ? ` בקטגוריית "${selectedCategory}"` : ""}
          </div>

          <div className="products-grid">
            {filteredProducts.map((p: any) => {
              const pid = p._id || p.id;
              return (
                <NavLink key={pid} to={`/products-details/${pid}`} className="product-link">
                  <ProductCard product={p} />
                </NavLink>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default Home;
