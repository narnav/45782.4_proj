import { api } from "./api";

export type CheckoutResponse = {
    ok: boolean;
    order_id: string;
    subtotal: number;
    discount: number;
    total: number;
    currency: string;
};

class OrderService {
    public async getMyOrders(): Promise<any[]> {
        const res = await api.get("/orders");
        return res.data;
    }

    public async checkout(payment_method: "credit" | "paypal", currency: string = "ILS"): Promise<CheckoutResponse> {
        const res = await api.post<CheckoutResponse>("/orders/checkout", { payment_method, currency });
        return res.data;
    }

    public async deleteOrder(orderId: string) {
        const res = await api.delete(`/orders/${orderId}`);
        return res.data;
    }
}

const orderService = new OrderService();
export default orderService;