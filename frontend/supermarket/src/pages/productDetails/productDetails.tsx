import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import './productDetails.css';
import { productService } from "../../services/product";
import { useDispatch } from "react-redux";
import { addToCart } from "../../store/cartSlice";
import cartService from "../../services/card";
import notify from "../../services/toastConfig";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;

        productService
            .get_products()
            .then((data: any[]) => {
                const p = data.find((x) => String(x._id ?? x.id) === String(id));

                if (!p) {
                    setError("המוצר לא נמצא");
                } else {
                    setProduct(p);
                }
            })
            .catch(() => setError("שגיאה בטעינת מוצר"))
            .finally(() => setLoading(false));
    }, [id]);

    const handleAddToCart = async () => {
        if (!product) return;

        const pid = String(product._id ?? product.id ?? "");
        if (!pid) {
            notify.error("מזהה מוצר חסר");
            return;
        }

        dispatch(addToCart({ productId: pid, qty: 1 }));
        notify.success("המוצר נוסף לעגלה");

        try {
            await cartService.addToCart(pid, 1);
        } catch (err: any) {
            if (err.response?.status !== 401) {
                console.error("Error adding to cart server:", err);
            }
        }
    };

    if (loading) {
        return <div className="details-wrap">טוען מוצר...</div>;
    }

    if (error) {
        return (
            <div className="details-wrap error">
                {error}
                <button className="back-btn" onClick={() => navigate(-1)}>
                    חזרה
                </button>
            </div>
        );
    }

    const title = product.name ?? product.title;
    const desc = product.description ?? "";
    const price = product.price;
    const img = product.image_url ?? product.image;

    return (
        <div className="details-wrap" dir="rtl">
            <button className="back-btn" onClick={() => navigate(-1)}>
                ← חזרה
            </button>

            <div className="details-card">
                <div className="details-image-section">
                    {img ? (
                        <img src={img} className="details-image" alt={title} />
                    ) : (
                        <div className="details-placeholder">🛒</div>
                    )}
                </div>

                <div className="details-content">
                    <h2 className="details-title">{title}</h2>

                    {product.category ? (
                        <div className="details-category">
                            קטגוריה: {product.category}
                        </div>
                    ) : null}

                    <p className="details-desc">{desc}</p>

                    <div className="details-price">{price} ₪</div>

                    <button className="add-btn" onClick={handleAddToCart}>
                        הוסף לעגלה
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;