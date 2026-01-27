import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import orderService from "../../services/order";
import type { OrderModel } from "../../models/order_model";
import notify from "../../services/toastConfig";
import "./orderHistory.css";
import type { AppDispatch } from "../../store/store";
import {
    resetCheckout,
    setProvider,
    setExistingOrder,
    setPreserveCartOnSuccess,
    paypalCreateOrderThunk,
    stripeCreateIntentThunk,
} from "../../store/checkoutSlice";

function OrderHistory() {
    const [orders, setOrders] = useState<OrderModel[]>([]);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    useEffect(() => {
        loadOrders();
    }, []);

    async function loadOrders() {
        try {
            const data = await orderService.getMyOrders();
            setOrders(Array.isArray(data) ? data : []);
        } catch (err: any) {
            if (err.response?.status === 401) {
                notify.warning("כדי לצפות בהיסטוריית ההזמנות, עליך להתחבר לחשבון");
            } else {
                notify.error("שגיאה בטעינת היסטוריית הזמנות, אנא נסה שוב");
            }
        } finally {
            setLoading(false);
        }
    }

    const handlePayNow = async (order: any) => {
        try {
            const method = String(order?.payment_method ?? "");
            const orderId = String(order?.id ?? order?._id ?? "");
            if (!orderId) {
                notify.error("חסר order id");
                return;
            }

            dispatch(resetCheckout());
            dispatch(setPreserveCartOnSuccess(true));

            if (method === "paypal") {
                dispatch(setProvider("paypal"));
                dispatch(setExistingOrder({ order_id: orderId }));
                const ppRes = await dispatch(paypalCreateOrderThunk({ order_id: orderId }));
                if (paypalCreateOrderThunk.rejected.match(ppRes)) return;

                const approveUrl = ppRes.payload.approve_url;
                if (approveUrl) {
                    window.open(approveUrl, "_blank", "noopener,noreferrer");
                } else {
                    notify.error("שגיאה בקבלת קישור PayPal");
                    return;
                }

                navigate("/checkout", { state: { keepCheckout: true } });
                return;
            }

            dispatch(setProvider("stripe"));
            dispatch(setExistingOrder({ order_id: orderId }));
            const stRes = await dispatch(stripeCreateIntentThunk({ order_id: orderId }));
            if (stripeCreateIntentThunk.rejected.match(stRes)) return;

            navigate("/checkout", { state: { keepCheckout: true } });
            notify.success("הזן פרטי אשראי");
        } catch (err: any) {
            notify.error(err?.message || "שגיאה בתשלום חוזר");
        }
    };

    if (loading) return <div className="orders-loading">טוען הזמנות...</div>;

    return (
        <div className="orders-page" dir="rtl">
            <h1 className="page-title">ההזמנות שלי</h1>

            {orders.length === 0 ? (
                <div className="no-orders">
                    <span className="empty-icon">📦</span>
                    <p>עדיין לא ביצעת הזמנות.</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order: any) => {
                        const orderId = String(order.id ?? order._id ?? "");
                        const createdAt = order.created_at ? new Date(order.created_at) : null;
                        const items = Array.isArray(order.items) ? order.items : [];

                        const isPending = (order.status === 'pending' || order.payment_status === 'unpaid') && order.status !== 'canceled';

                        return (
                            <div key={orderId || Math.random()} className="order-card">
                                <div className="order-header">
                                    <div className="order-id">
                                        <span className="label">הזמנה מס׳</span>
                                        <span className="value">#{orderId.slice(-6) || "—"}</span>
                                    </div>

                                    <div className="order-date">
                                        {createdAt && !isNaN(createdAt.getTime())
                                            ? `${createdAt.toLocaleDateString("he-IL")} ${createdAt.toLocaleTimeString("he-IL", {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}`
                                            : "—"}
                                    </div>

                                    <div className="status-section">
                                        {isPending && (
                                            <button
                                                className="pay-now-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePayNow(order);
                                                }}
                                            >
                                                שלם עכשיו
                                            </button>
                                        )}
                                        <div className={`order-status status-${order.status}`}>
                                            {getStatusText(order.status)}
                                        </div>
                                    </div>
                                </div>

                                <div className="order-items-preview">
                                    {items.length === 0 ? (
                                        <div className="order-item-row">
                                            <div className="item-details">
                                                <span className="item-name">אין פריטים להצגה</span>
                                            </div>
                                        </div>
                                    ) : (
                                        items.map((item: any, idx: number) => {
                                            const imgUrl = item.image_url;

                                            return (
                                                <div key={idx} className="order-item-row">
                                                    <div className="item-img">
                                                        {imgUrl ? <img src={imgUrl} alt="" /> : "🛒"}
                                                    </div>
                                                    <div className="item-details">
                                                        <span className="item-name">{item.product_name_snapshot}</span>
                                                        <span className="item-qty">x{item.quantity}</span>
                                                    </div>
                                                    <div className="item-price">₪{Number(item.line_total ?? 0).toFixed(2)}</div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="order-footer">
                                    <div className="payment-info">
                                        שולם ב: <strong>{getPaymentMethodText(order.payment_method)}</strong>
                                    </div>
                                    <div className="order-total">
                                        <span>סה״כ:</span>
                                        <span className="total-amount">₪{Number(order.total ?? 0).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function getStatusText(status: string) {
    const map: any = {
        pending: "ממתין לתשלום",
        paid: "שולם",
        shipped: "נשלח",
        completed: "הושלם",
        canceled: "בוטל",
    };
    return map[status] || status || "—";
}

function getPaymentMethodText(method: string | null) {
    if (!method) return "—";
    const map: any = {
        paypal: "PayPal",
        credit: "אשראי",
        cash: "מזומן",
    };
    return map[method] || method;
}

export default OrderHistory;