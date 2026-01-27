import { useState, useMemo } from "react";
import type { Product } from "../../models/product_model";
import "./productCard.css";
import notify from "../../services/toastConfig";
import cartService from "../../services/card";
import { useDispatch } from "react-redux";
import { addToCart } from "../../store/cartSlice";
import { useNavigate } from "react-router-dom";

type Props = {
    product: Product;
};

const ProductCard = ({ product }: Props) => {
    const p: any = product;
    const productId: string = String(p.id ?? p._id ?? "");
    const title = p.name ?? p.title ?? p.product_name ?? `מוצר ${productId}`;
    const desc = p.description ?? p.desc ?? "";
    const basePrice = Number(p.price ?? p.cost ?? p.amount ?? 0);
    const img = p.image ?? p.imageUrl ?? p.image_url ?? "";
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [qty, setQty] = useState(1);
    const handleCardClick = () => {
        navigate(`/products-details/${productId}`);
    };

    const handleIncrement = (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        setQty((prev) => prev + 1);
    };

    const handleDecrement = (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        if (qty > 1) setQty((prev) => prev - 1);
    };

    const dealBadgeText = useMemo(() => {
        const name = title.trim();

        if (name.includes("דנונה")) return "4 ב-10 ₪";
        if (name.includes("קולה")) return "3 ב-19.90 ₪";
        if (name.includes("מיץ תפוזים")) return "3 ב-24.90 ₪";
        if (name.includes("פיצה") && name.includes("קפואה")) return "2 ב-39.90 ₪";
        if (["מלפפון", "עגבנייה", "בצל", "תפוח אדמה"].some((v) => name.includes(v))) return "1+5 חינם";

        return "5% הנחה ב-3+ יח'";
    }, [title]);

    const discountedTotalStr = useMemo(() => {
        const name = title.trim();
        let total = 0;

        if (name.includes("דנונה")) {
            const sets = Math.floor(qty / 4);
            const remainder = qty % 4;
            total = sets * 10.0 + remainder * basePrice;
        } else if (name.includes("קולה")) {
            const sets = Math.floor(qty / 3);
            const remainder = qty % 3;
            total = sets * 19.9 + remainder * basePrice;
        } else if (name.includes("מיץ תפוזים")) {
            const sets = Math.floor(qty / 3);
            const remainder = qty % 3;
            total = sets * 24.9 + remainder * basePrice;
        } else if (name.includes("פיצה") && name.includes("קפואה")) {
            const sets = Math.floor(qty / 2);
            const remainder = qty % 2;
            total = sets * 39.9 + remainder * basePrice;
        } else if (["מלפפון", "עגבנייה", "בצל", "תפוח אדמה"].some((v) => name.includes(v))) {
            const sets = Math.floor(qty / 6);
            const payFor = qty - sets;
            total = payFor * basePrice;
        } else {
            let t = basePrice * qty;
            if (qty >= 3) t = t * 0.95;
            total = t;
        }

        return total.toFixed(2);
    }, [qty, basePrice, title]);

    const standardTotalNum = basePrice * qty;
    const discountedTotalNum = Number(discountedTotalStr);
    const hasDiscount = standardTotalNum > discountedTotalNum + 0.01 && basePrice > 0;

    const onAddToCart = async (e: any) => {
        e.preventDefault();
        e.stopPropagation();

        dispatch(addToCart({ productId, qty }));
        notify.success(`הוספו ${qty} יחידות לסל`);

        try {
            await cartService.addToCart(productId, qty);
        } catch (err: any) {
            if (err.response?.status !== 401) {
                notify.error("שגיאה בהוספה לעגלה");
            }
        }
    };

    return (
        <div className="product-card" dir="rtl" onClick={handleCardClick}>
            <div className="product-image-wrap">
                <div className="product-deal-badge">{dealBadgeText}</div>

                {img ? (
                    <img className="product-image" src={img} alt={title} />
                ) : (
                    <div className="product-image-placeholder">🛒</div>
                )}
            </div>

            <div className="product-body">
                <div className="product-title">{title}</div>

                {desc ? <div className="product-desc">{desc}</div> : <div className="product-desc empty"> </div>}

                <div className="product-footer">
                    <div className="price-qty-row">
                        <div className="product-price-container">
                            {basePrice > 0 ? (
                                hasDiscount ? (
                                    <>
                                        <span className="original-price-strikethrough">{standardTotalNum.toFixed(2)} ₪</span>
                                        <span className="final-price-discounted">{discountedTotalStr} ₪</span>
                                    </>
                                ) : (
                                    <span className="final-price-regular">{standardTotalNum.toFixed(2)} ₪</span>
                                )
                            ) : (
                                <span className="no-price">—</span>
                            )}
                        </div>

                        <div className="card-qty-buttons" onClick={(e) => e.stopPropagation()}>
                            <button className="card-qty-btn" onClick={handleDecrement} disabled={qty <= 1}>
                                -
                            </button>
                            <span className="card-qty-val">{qty}</span>
                            <button className="card-qty-btn" onClick={handleIncrement}>
                                +
                            </button>
                        </div>
                    </div>

                    <button className="product-btn" onClick={onAddToCart}>
                        הוסף לעגלה
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
