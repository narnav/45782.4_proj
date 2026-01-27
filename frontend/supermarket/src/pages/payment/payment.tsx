import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store/store";
import { api } from "../../services/api";
import notify from "../../services/toastConfig";
import { clearCart } from "../../store/cartSlice";

import {
  createOrderThunk,
  paypalCreateOrderThunk,
  paypalCaptureThunk,
  selectCheckout,
  setProvider,
  stripeCreateIntentThunk,
  syncCartThunk,
  resetCheckout,
  setPreserveCartOnSuccess,
} from "../../store/checkoutSlice";
import StripeSection from "./StripeSection";
import "./payment.css";
import { useNavigate, useLocation } from "react-router-dom";

type CartItem = {
  productId: string;
  qty: number;
};

function Payment() {
  const dispatch = useDispatch<AppDispatch>();
  const cartItems = useSelector((s: any) => (s.cart?.items ?? [])) as CartItem[];
  const checkout = useSelector(selectCheckout);
  const isAuthenticated = useSelector((s: any) => Boolean(s.auth?.isAuthenticated));
  const [productsMap, setProductsMap] = useState<Record<number, any>>({});
  const [loadingProducts, setLoadingProducts] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const keepCheckout = Boolean((location.state as any)?.keepCheckout);

  const busy =
    checkout.status === "syncing_cart" ||
    checkout.status === "creating_order" ||
    checkout.status === "paypal_capturing";

  const productIds = useMemo(() => {
    const ids = cartItems.map((x) => Number(x.productId)).filter((x) => x > 0);
    return Array.from(new Set(ids));
  }, [cartItems]);

  useEffect(() => {
    if (!keepCheckout) {
      dispatch(resetCheckout());
      dispatch(setPreserveCartOnSuccess(false));
    }
  }, [dispatch, keepCheckout]);

  useEffect(() => {
    const fetchProductsByIds = async () => {
      try {
        if (productIds.length === 0) {
          setProductsMap({});
          return;
        }
        setLoadingProducts(true);
        const res = await api.get("/products", {
          params: { ids: productIds.join(",") },
        });
        const arr = Array.isArray(res.data) ? res.data : res.data?.items ?? [];
        const map: Record<number, any> = {};
        for (const p of arr) {
          const id = Number(p?.id);
          if (!id) continue;
          map[id] = p;
        }
        setProductsMap(map);
      } catch (e: any) {
        notify.error(e?.response?.data?.message ?? "שגיאה בטעינת מוצרים");
        setProductsMap({});
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProductsByIds();
  }, [productIds]);

  const cartView = useMemo(() => {
    return cartItems
      .map((it) => {
        const product = productsMap[Number(it.productId)];
        if (!product) return null;
        return { product, qty: Number(it.qty) };
      })
      .filter(Boolean) as Array<{ product: any; qty: number; }>;
  }, [cartItems, productsMap]);

  const { localTotal, localDiscount, localSubtotal } = useMemo(() => {
    let subtotal = 0;
    let discount = 0;

    cartView.forEach(({ product, qty }) => {
      const price = Number(product.price || 0);
      const name = (product.name || "").trim();
      const lineTotal = price * qty;
      subtotal += lineTotal;

      if (name.includes("דנונה")) {
        const sets = Math.floor(qty / 4);
        if (sets > 0) {
          const regular = 4 * price;
          const deal = 10.00;
          discount += sets * (regular - deal);
        }
      }
      else if (name.includes("קולה")) {
        const sets = Math.floor(qty / 3);
        if (sets > 0) {
          const regular = 3 * price;
          const deal = 19.90;
          discount += sets * (regular - deal);
        }
      }
      else if (name.includes("מיץ תפוזים")) {
        const sets = Math.floor(qty / 3);
        if (sets > 0) {
          const regular = 3 * price;
          const deal = 24.90;
          discount += sets * (regular - deal);
        }
      }
      else if (name.includes("פיצה") && name.includes("קפואה")) {
        const sets = Math.floor(qty / 2);
        if (sets > 0) {
          const regular = 2 * price;
          const deal = 39.90;
          discount += sets * (regular - deal);
        }
      }
      else if (["מלפפון", "עגבנייה", "בצל", "תפוח אדמה"].some(v => name.includes(v))) {
        const sets = Math.floor(qty / 6);
        if (sets > 0) {
          discount += sets * price;
        }
      }
      else {
        if (qty >= 3) {
          discount += lineTotal * 0.05;
        }
      }
    });

    const total = subtotal - discount;
    return {
      localSubtotal: subtotal,
      localDiscount: discount,
      localTotal: total > 0 ? total : 0
    };
  }, [cartView]);

  const displaySubtotal = checkout.order_id && checkout.subtotal !== undefined ? checkout.subtotal : localSubtotal;
  const displayDiscount = checkout.order_id && checkout.discount !== undefined ? checkout.discount : localDiscount;
  const displayTotal = checkout.order_id && checkout.total !== undefined ? checkout.total : localTotal;

  const start = async () => {
    if (!isAuthenticated) {
      notify.warning("כדי לשלם צריך להתחבר");
      return;
    }
    if (!cartItems.length) {
      notify.warning("העגלה ריקה");
      return;
    }

    const syncRes = await dispatch(syncCartThunk());
    if (syncCartThunk.rejected.match(syncRes)) return;

    const orderRes = await dispatch(createOrderThunk({ provider: checkout.provider, currency: "ILS" }));
    if (createOrderThunk.rejected.match(orderRes)) return;

    const order_id = orderRes.payload.order_id;

    if (checkout.provider === "paypal") {
      const ppRes = await dispatch(paypalCreateOrderThunk({ order_id }));
      if (paypalCreateOrderThunk.rejected.match(ppRes)) return;

      const approveUrl = ppRes.payload.approve_url;
      if (approveUrl) {
        window.open(approveUrl, "_blank", "noopener,noreferrer");
        notify.success("חלון PayPal נפתח");
      } else {
        notify.error("שגיאה בקבלת קישור PayPal");
      }
      return;
    }

    const stRes = await dispatch(stripeCreateIntentThunk({ order_id }));
    if (stripeCreateIntentThunk.rejected.match(stRes)) return;
    notify.success("הזן פרטי אשראי");
  };

  const capturePayPal = async () => {
    if (!checkout.paypal_order_id) {
      notify.error("חסר paypal_order_id");
      return;
    }
    const res = await dispatch(paypalCaptureThunk({ paypal_order_id: checkout.paypal_order_id }));
    if (paypalCaptureThunk.fulfilled.match(res)) {
      if (!checkout.preserveCartOnSuccess) dispatch(clearCart());
      navigate("/order-history");
      notify.success("התשלום הושלם");
    }
  };

  const handleStripeSuccess = async () => {
    if (!checkout.order_id) {
      if (!checkout.preserveCartOnSuccess) dispatch(clearCart());
      navigate("/");
      return;
    }

    try {
      await api.post("/payments/stripe/verify", { order_id: checkout.order_id });
      notify.success("התשלום אושר סופית");
    } catch (e) {
      console.error("Manual verification failed", e);
    }

    if (!checkout.preserveCartOnSuccess) dispatch(clearCart());
    navigate("/order-history");
  };

  return (
    <div className="payment-page">
      <h1 className="payment-title">קופה ותשלום</h1>

      <div className="payment-grid">
        <div className="payment-card">
          <h2 className="card-title">אמצעי תשלום</h2>

          <div className="methods-grid">
            <label className="method-label">
              <input
                type="radio"
                checked={checkout.provider === "paypal"}
                onChange={() => dispatch(setProvider("paypal"))}
              />
              <div className="method-box">
                <span>🅿️ PayPal</span>
              </div>
            </label>

            <label className="method-label">
              <input
                type="radio"
                checked={checkout.provider === "stripe"}
                onChange={() => dispatch(setProvider("stripe"))}
              />
              <div className="method-box">
                <span>💳 אשראי</span>
              </div>
            </label>
          </div>

          {checkout.error && <div className="msg-error">{checkout.error}</div>}

          <button
            className="action-btn"
            onClick={start}
            disabled={
              busy ||
              cartItems.length === 0 ||
              checkout.status === "paypal_waiting_approval" ||
              (checkout.provider === "stripe" && checkout.status === "stripe_ready")
            }
          >
            {busy ? "מעבד נתונים..." : "המשך לתשלום מאובטח"}
          </button>

          {checkout.provider === "paypal" && checkout.status === "paypal_waiting_approval" && (
            <div className="paypal-area">
              <div style={{ marginBottom: 10 }}>החלון נפתח. לאחר האישור:</div>
              <button className="action-btn" onClick={capturePayPal} style={{ marginTop: 0 }}>
                אישרתי ב-PayPal - סיים הזמנה
              </button>
            </div>
          )}

          {checkout.provider === "stripe" && checkout.status === "stripe_ready" && checkout.stripe_client_secret && (
            <div style={{ marginTop: 20 }}>
              <StripeSection
                clientSecret={checkout.stripe_client_secret}
                onSuccess={handleStripeSuccess}
              />
            </div>
          )}

          {checkout.status === "success" && (
            <div className="msg-success">התשלום בוצע בהצלחה! תודה.</div>
          )}
        </div>

        <div className="payment-card">
          <h2 className="card-title">סיכום הזמנה</h2>

          {loadingProducts && <div className="msg-empty">טוען פריטים...</div>}

          {!loadingProducts && cartItems.length === 0 ? (
            <div className="msg-empty">העגלה ריקה</div>
          ) : (
            <>
              <div className="cart-items-list">
                {cartView.map((it) => (
                  <div key={it.product.id} className="cart-item-row">
                    <div className="item-info">
                      <h4>{it.product.name}</h4>
                      <span>כמות: {it.qty}</span>
                    </div>
                    <div className="item-price">
                      ₪{(Number(it.product.price ?? 0) * Number(it.qty ?? 0)).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-total-section" style={{ marginTop: 20, borderTop: "1px solid #eee", paddingTop: 10 }}>
                <div className="cart-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span>סכום ביניים</span>
                  <span>₪{displaySubtotal.toFixed(2)}</span>
                </div>

                {displayDiscount > 0 && (
                  <div className="cart-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: "green", fontWeight: "bold" }}>
                    <span>הנחה</span>
                    <span>-₪{displayDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="cart-total" style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: "bold", marginTop: 10 }}>
                  <span>סה״כ לתשלום</span>
                  <span>₪{displayTotal.toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Payment;