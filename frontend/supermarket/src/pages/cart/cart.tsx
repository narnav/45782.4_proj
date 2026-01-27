import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { CartItemModel, CartModel } from "../../models/cart_model";
import { removeFromCart, replaceCart, setQty } from "../../store/cartSlice";
import cartService from "../../services/card";
import "./cart.css";
import notify from "../../services/toastConfig";
import { api } from "../../services/api";

type LocalCartItem = { productId: string; qty: number };

type ProductLite = {
    id: string;
    name?: string;
    price?: number;
    image_url?: string;
    description?: string;
};

export default function Cart() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const localItems = useSelector((s: any) => (s.cart?.items ?? []) as LocalCartItem[]);
    const isAuthenticated = useSelector((s: any) => s.auth?.isAuthenticated);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [serverCart, setServerCart] = useState<CartModel | null>(null);
    const [productsMap, setProductsMap] = useState<Record<string, ProductLite>>({});
    const itemsForDisplay = useMemo(() => {
        if (isAuthenticated && serverCart?.items) {
            return serverCart.items.map((it: CartItemModel) => {
                const pid = String((it as any).product_id ?? (it as any).productId ?? "");
                return {
                    productId: String(pid),
                    qty: Number((it as any).quantity ?? 0),
                    product: {
                        id: pid,
                        name: (it as any).name,
                        price: (it as any).price,
                        image_url: (it as any).image_url,
                        description: "",
                    } as any,
                    price: Number((it as any).price ?? 0),
                };
            });
        }

        return localItems
            .map((it) => {
                const p = productsMap[it.productId];
                if (!p) return null;
                return {
                    productId: String(it.productId),
                    qty: Number(it.qty ?? 0),
                    product: p as any,
                    price: Number(p.price ?? 0),
                };
            })
            .filter(Boolean) as Array<{ productId: string; qty: number; product: any; price: number }>;
    }, [isAuthenticated, serverCart, localItems, productsMap]);

    const { cartTotal, cartDiscount, cartSubtotal } = useMemo(() => {
        let subtotal = 0;
        let discount = 0;

        itemsForDisplay.forEach((it) => {
            const price = Number(it.price || 0);
            const qty = Number(it.qty || 0);
            const name = (it.product.name || "").trim();
            const lineTotal = price * qty;

            subtotal += lineTotal;

            if (name.includes("דנונה")) {
                const sets = Math.floor(qty / 4);
                if (sets > 0) {
                    const regular = 4 * price;
                    const deal = 10.0;
                    discount += sets * (regular - deal);
                }
            } else if (name.includes("קולה")) {
                const sets = Math.floor(qty / 3);
                if (sets > 0) {
                    const regular = 3 * price;
                    const deal = 19.9;
                    discount += sets * (regular - deal);
                }
            } else if (name.includes("מיץ תפוזים")) {
                const sets = Math.floor(qty / 3);
                if (sets > 0) {
                    const regular = 3 * price;
                    const deal = 24.9;
                    discount += sets * (regular - deal);
                }
            } else if (name.includes("פיצה") && name.includes("קפואה")) {
                const sets = Math.floor(qty / 2);
                if (sets > 0) {
                    const regular = 2 * price;
                    const deal = 39.9;
                    discount += sets * (regular - deal);
                }
            } else if (["מלפפון", "עגבנייה", "בצל", "תפוח אדמה"].some((v) => name.includes(v))) {
                const sets = Math.floor(qty / 6);
                if (sets > 0) {
                    discount += sets * price;
                }
            } else {
                if (qty >= 3) {
                    discount += lineTotal * 0.05;
                }
            }
        });

        const total = subtotal - discount;
        return {
            cartSubtotal: subtotal,
            cartDiscount: discount,
            cartTotal: total > 0 ? total : 0,
        };
    }, [itemsForDisplay]);

    async function fetchProductsByIds(ids: string[]) {
        const unique = Array.from(new Set(ids)).map(String).filter((x) => x.trim().length > 0);
        if (unique.length === 0) {
            setProductsMap({});
            return;
        }

        try {
            const res = await api.get("/products", { params: { ids: unique.join(",") } });
            const arr = Array.isArray(res.data) ? res.data : res.data?.items ?? [];
            const map: Record<string, ProductLite> = {};
            for (const p of arr) {
                const rawId = p?.id ?? p?._id;
                const id = rawId ? String(rawId) : "";
                if (!id) continue;

                map[id] = {
                    id,
                    name: p?.name ?? p?.title ?? p?.product_name,
                    price: p?.price ?? p?.cost ?? p?.amount,
                    image_url: p?.image_url ?? p?.image ?? p?.imageUrl,
                    description: p?.description ?? p?.desc ?? "",
                };
            }
            setProductsMap(map);
        } catch {
            setProductsMap({});
        }
    }

    async function checkOut() {
        if (isAuthenticated) {
            navigate("/checkout");
        } else {
            notify.warning("כדי לסיים את ההזמנה, יש להתחבר לחשבון");
            setTimeout(() => {
                navigate("/login");
            }, 1500);
        }
    }

    async function load() {
        setError(null);
        setLoading(true);
        if (isAuthenticated) {
            try {
                const data = (await cartService.syncAndFetchMergedCart()) as CartModel;
                setServerCart(data);
                dispatch(
                    replaceCart(
                        (data.items ?? []).map((it: CartItemModel) => ({
                            productId: String((it as any).product_id ?? ""),
                            qty: Number((it as any).quantity ?? 0),
                        }))
                    )
                );
            } catch (e: any) {
                if (e?.response?.status === 401) {
                    setServerCart(null);
                    await fetchProductsByIds(localItems.map((x) => x.productId));
                } else {
                    setError(e?.response?.data?.message ?? "שגיאה בטעינת העגלה");
                    setServerCart(null);
                    await fetchProductsByIds(localItems.map((x) => x.productId));
                }
            } finally {
                setLoading(false);
            }
            return;
        }
        setServerCart(null);
        await fetchProductsByIds(localItems.map((x) => x.productId));
        setLoading(false);
    }

    useEffect(() => {
        load();
    }, [isAuthenticated]);

    async function updateQty(productId: string, qty: number) {
        if (qty <= 0) {
            if (isAuthenticated) {
                try {
                    const data = (await cartService.removeItem(productId)) as CartModel;
                    setServerCart(data);

                    dispatch(
                        replaceCart(
                            (data.items ?? []).map((it: CartItemModel) => ({
                                productId: String((it as any).product_id ?? ""),
                                qty: Number((it as any).quantity ?? 0),
                            }))
                        )
                    );
                } catch (e: any) {
                    console.error(e);
                    setError("שגיאה במחיקה מהשרת");
                    load();
                }
            } else {
                dispatch(removeFromCart(productId));
            }
            return;
        }

        if (isAuthenticated) {
            try {
                const res = await api.patch(`/cart/items/${productId}`, { quantity: qty });
                const data = res.data as CartModel;
                setServerCart(data);
                dispatch(
                    replaceCart(
                        (data.items ?? []).map((it: CartItemModel) => ({
                            productId: String((it as any).product_id ?? ""),
                            qty: Number((it as any).quantity ?? 0),
                        }))
                    )
                );
            } catch (e: any) {
                setError("שגיאה בעדכון כמות");
            }
        } else {
            dispatch(setQty({ productId, qty }));
        }
    }

    if (loading) return <div className="cart-loading">טוען...</div>;

    return (
        <div className="cart-wrap" dir="rtl">
            <div className="cart-header">
                <h2 className="cart-title">העגלה שלי</h2>
            </div>

            {error && <div className="cart-error">{error}</div>}

            {itemsForDisplay.length === 0 ? (
                <div className="cart-empty">העגלה ריקה.</div>
            ) : (
                <>
                    <div className="cart-items-list">
                        {itemsForDisplay.map((it) => {
                            const lineTotal = Number(it.price ?? 0) * Number(it.qty ?? 0);
                            const imgUrl = it.product.image_url || it.product.image;

                            return (
                                <div key={it.productId} className="cart-item-card">
                                    <div className="cart-product-view">
                                        {imgUrl ? (
                                            <img
                                                src={imgUrl}
                                                alt={it.product.name}
                                                className="cart-item-image"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/150";
                                                }}
                                            />
                                        ) : (
                                            <div className="cart-item-placeholder">🛒</div>
                                        )}
                                    </div>

                                    <div className="cart-item-info">
                                        <h3 className="cart-item-title">{it.product.name}</h3>

                                        <div className="info-qty-controls">
                                            <span>כמות:</span>
                                            <div className="qty-buttons">
                                                <button
                                                    className="qty-btn"
                                                    onClick={() => updateQty(it.productId, it.qty - 1)}
                                                    disabled={it.qty <= 1}
                                                >
                                                    -
                                                </button>
                                                <span className="qty-value">{it.qty}</span>
                                                <button className="qty-btn" onClick={() => updateQty(it.productId, it.qty + 1)}>
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        <div className="info-price">מחיר יחידה: {it.price?.toFixed(2) ?? "—"} ₪</div>
                                        <div className="info-total">סה״כ: {lineTotal.toFixed(2)} ₪</div>

                                        <button className="remove-item-btn" onClick={() => updateQty(it.productId, 0)}>
                                            הסר מוצר
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cart-footer">
                        <div className="footer-info">
                            <div
                                className="footer-label-row"
                                style={{ display: "flex", justifyContent: "space-between", width: "100%" }}
                            >
                                <span>סכום ביניים:</span>
                                <span>{cartSubtotal.toFixed(2)} ₪</span>
                            </div>

                            {cartDiscount > 0 && (
                                <div
                                    className="footer-label-row"
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        width: "100%",
                                        color: "green",
                                    }}
                                >
                                    <span>הנחה:</span>
                                    <span>-{cartDiscount.toFixed(2)} ₪</span>
                                </div>
                            )}

                            <div
                                className="footer-label-row total"
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    width: "100%",
                                    marginTop: "10px",
                                    fontWeight: "bold",
                                    fontSize: "1.2rem",
                                }}
                            >
                                <span>סה״כ לתשלום:</span>
                                <span>{cartTotal.toFixed(2)} ₪</span>
                            </div>
                        </div>
                        <button className="checkout-btn" onClick={checkOut}>
                            לתשלום
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
