import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useMemo, useState } from "react";
import notify from "../../services/toastConfig";

const pk = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const stripePromise = pk ? loadStripe(pk) : null;

export default function StripeSection({ clientSecret, onSuccess }: { clientSecret: string; onSuccess: () => void }) {
  if (!stripePromise) {
    return <div style={{ color: "red", padding: 20 }}>שגיאת קונפיגורציה: חסר מפתח Stripe</div>;
  }

  const options = useMemo(() => ({ clientSecret }), [clientSecret]);

  return (
    <Elements stripe={stripePromise} options={options}>
      <StripeForm onSuccess={onSuccess} />
    </Elements>
  );
}

function StripeForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const pay = async () => {
    if (!stripe || !elements) return;

    setLoading(true);
    const result = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });
    setLoading(false);

    if (result.error) {
      notify.error(result.error.message || "שגיאה בתשלום");
      return;
    }
    onSuccess();
  };

  return (
    <div style={{ background: "#f9fafb", padding: 15, borderRadius: 12, border: "1px solid #e5e7eb" }}>
      <PaymentElement />
      <button
        onClick={pay}
        disabled={!stripe || !elements || loading}
        className="action-btn"
        style={{ marginTop: 20 }}
      >
        {loading ? "מבצע תשלום..." : "שלם עכשיו"}
      </button>
    </div>
  );
}