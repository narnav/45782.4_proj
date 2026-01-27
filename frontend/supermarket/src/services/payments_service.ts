import { api } from "./api";

type PayPalLink = { rel?: string; href?: string; method?: string };

class PaymentsService {
  public async paypalCreateOrder(order_id: string): Promise<{ paypal_order_id: string; approve_url: string | null }> {
    const res = await api.post("/payments/paypal/create-order", { order_id });
    const data = res.data;
    const paypal_order_id = String(data?.paypal_order_id ?? "");
    const links: PayPalLink[] = data?.paypal?.links ?? [];
    const approve_url =
      links.find((l) => (l.rel || "").toLowerCase() === "approve")?.href ||
      links.find((l) => (l.rel || "").toLowerCase() === "payer-action")?.href ||
      null;
    return { paypal_order_id, approve_url };
  }

  public async paypalCapture(paypal_order_id: string) {
    const res = await api.post("/payments/paypal/capture", { paypal_order_id });
    return res.data;
  }

  public async stripeCreateIntent(order_id: string): Promise<{ client_secret: string; payment_intent_id: string }> {
    const res = await api.post("/payments/stripe/create-intent", { order_id });
    return res.data;
  }
}

const paymentsService = new PaymentsService();
export default paymentsService;
