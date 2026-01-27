import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";
import orderService from "../services/order";
import paymentsService from "../services/payments_service";
import cartService from "../services/card";

export type PaymentProvider = "paypal" | "stripe";
type Status =
  | "idle"
  | "syncing_cart"
  | "creating_order"
  | "paypal_waiting_approval"
  | "paypal_capturing"
  | "stripe_ready"
  | "success"
  | "error";

type CheckoutState = {
  provider: PaymentProvider;
  status: Status;
  error?: string;
  preserveCartOnSuccess: boolean;
  order_id?: string;
  total?: number;
  subtotal?: number;
  discount?: number;
  currency?: string;
  paypal_order_id?: string;
  paypal_approve_url?: string | null;
  stripe_client_secret?: string;
  stripe_payment_intent_id?: string;
};

const initialState: CheckoutState = {
  provider: "paypal",
  status: "idle",
  preserveCartOnSuccess: false,
};

export const syncCartThunk = createAsyncThunk<void, void, { rejectValue: string; }>(
  "checkout/syncCart",
  async (_, thunkApi) => {
    try {
      await cartService.syncAndFetchMergedCart();
    } catch (e: any) {
      return thunkApi.rejectWithValue(e?.response?.data?.message ?? "שגיאה בסנכרון עגלה לשרת");
    }
  }
);

export const createOrderThunk = createAsyncThunk<
  { order_id: string; total: number; subtotal: number; discount: number; currency: string; },
  { provider: PaymentProvider; currency?: string; },
  { rejectValue: string; }
>("checkout/createOrder", async ({ provider, currency = "ILS" }, thunkApi) => {
  try {
    const payment_method = provider === "paypal" ? "paypal" : "credit";
    const res = await orderService.checkout(payment_method, currency);
    return {
      order_id: res.order_id,
      total: res.total,
      subtotal: res.subtotal,
      discount: res.discount,
      currency: res.currency || "ILS"
    };
  } catch (e: any) {
    return thunkApi.rejectWithValue(e?.response?.data?.error ?? e?.response?.data?.message ?? "שגיאה ביצירת הזמנה");
  }
});

export const paypalCreateOrderThunk = createAsyncThunk<
  { paypal_order_id: string; approve_url: string | null; },
  { order_id: string; },
  { rejectValue: string; }
>("checkout/paypalCreateOrder", async ({ order_id }, thunkApi) => {
  try {
    const res = await paymentsService.paypalCreateOrder(order_id);
    return { paypal_order_id: res.paypal_order_id, approve_url: res.approve_url };
  } catch (e: any) {
    return thunkApi.rejectWithValue(e?.response?.data?.error ?? "שגיאה ביצירת PayPal Order");
  }
});

export const paypalCaptureThunk = createAsyncThunk<any, { paypal_order_id: string; }, { rejectValue: string; }>(
  "checkout/paypalCapture",
  async ({ paypal_order_id }, thunkApi) => {
    try {
      return await paymentsService.paypalCapture(paypal_order_id);
    } catch (e: any) {
      return thunkApi.rejectWithValue(e?.response?.data?.error ?? "שגיאה ב-Capture של PayPal");
    }
  }
);

export const stripeCreateIntentThunk = createAsyncThunk<
  { client_secret: string; payment_intent_id: string; },
  { order_id: string; },
  { rejectValue: string; }
>("checkout/stripeCreateIntent", async ({ order_id }, thunkApi) => {
  try {
    const res = await paymentsService.stripeCreateIntent(order_id);
    return { client_secret: res.client_secret, payment_intent_id: res.payment_intent_id };
  } catch (e: any) {
    return thunkApi.rejectWithValue(e?.response?.data?.error ?? "שגיאה ביצירת Stripe PaymentIntent");
  }
});

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {

    setExistingOrder(
      state,
      action: PayloadAction<{ order_id: string; total?: number; subtotal?: number; discount?: number; currency?: string; }>
    ) {
      state.status = "idle";
      state.error = undefined;
      state.order_id = action.payload.order_id;
      state.total = action.payload.total;
      state.subtotal = action.payload.subtotal;
      state.discount = action.payload.discount;
      state.currency = action.payload.currency;
      state.paypal_order_id = undefined;
      state.paypal_approve_url = undefined;
      state.stripe_client_secret = undefined;
      state.stripe_payment_intent_id = undefined;
    },

    setPreserveCartOnSuccess(state, action: PayloadAction<boolean>) {
      state.preserveCartOnSuccess = action.payload;
    },

    setProvider(state, action: PayloadAction<PaymentProvider>) {
      state.provider = action.payload;
      state.error = undefined;
      state.status = "idle";
      state.order_id = undefined;
      state.total = undefined;
      state.subtotal = undefined;
      state.discount = undefined;
      state.currency = undefined;
      state.paypal_order_id = undefined;
      state.paypal_approve_url = undefined;
      state.stripe_client_secret = undefined;
      state.stripe_payment_intent_id = undefined;
    },
    resetCheckout(state) {
      state.status = "idle";
      state.error = undefined;
      state.order_id = undefined;
      state.total = undefined;
      state.subtotal = undefined;
      state.discount = undefined;
      state.currency = undefined;
      state.paypal_order_id = undefined;
      state.paypal_approve_url = undefined;
      state.stripe_client_secret = undefined;
      state.stripe_payment_intent_id = undefined;
      state.preserveCartOnSuccess = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(syncCartThunk.pending, (s) => {
        s.status = "syncing_cart";
        s.error = undefined;
      })
      .addCase(syncCartThunk.fulfilled, (s) => {
        s.status = "idle";
      })
      .addCase(syncCartThunk.rejected, (s, a) => {
        s.status = "error";
        s.error = a.payload ?? "שגיאה בסנכרון עגלה";
      });

    builder
      .addCase(createOrderThunk.pending, (s) => {
        s.status = "creating_order";
        s.error = undefined;
      })
      .addCase(createOrderThunk.fulfilled, (s, a) => {
        s.order_id = a.payload.order_id;
        s.total = a.payload.total;
        s.subtotal = a.payload.subtotal;
        s.discount = a.payload.discount;
        s.currency = a.payload.currency;
        s.status = "idle";
      })
      .addCase(createOrderThunk.rejected, (s, a) => {
        s.status = "error";
        s.error = a.payload ?? "שגיאה ביצירת הזמנה";
      });

    builder
      .addCase(paypalCreateOrderThunk.pending, (s) => {
        s.status = "creating_order";
        s.error = undefined;
      })
      .addCase(paypalCreateOrderThunk.fulfilled, (s, a) => {
        s.paypal_order_id = a.payload.paypal_order_id;
        s.paypal_approve_url = a.payload.approve_url;
        s.status = "paypal_waiting_approval";
      })
      .addCase(paypalCreateOrderThunk.rejected, (s, a) => {
        s.status = "error";
        s.error = a.payload ?? "שגיאה ב-PayPal create-order";
      });

    builder
      .addCase(paypalCaptureThunk.pending, (s) => {
        s.status = "paypal_capturing";
        s.error = undefined;
      })
      .addCase(paypalCaptureThunk.fulfilled, (s) => {
        s.status = "success";
      })
      .addCase(paypalCaptureThunk.rejected, (s, a) => {
        s.status = "error";
        s.error = a.payload ?? "שגיאה ב-PayPal capture";
      });

    builder
      .addCase(stripeCreateIntentThunk.pending, (s) => {
        s.status = "creating_order";
        s.error = undefined;
      })
      .addCase(stripeCreateIntentThunk.fulfilled, (s, a) => {
        s.stripe_client_secret = a.payload.client_secret;
        s.stripe_payment_intent_id = a.payload.payment_intent_id;
        s.status = "stripe_ready";
      })
      .addCase(stripeCreateIntentThunk.rejected, (s, a) => {
        s.status = "error";
        s.error = a.payload ?? "שגיאה ב-Stripe create-intent";
      });
  },
});

export const { setProvider, resetCheckout, setExistingOrder, setPreserveCartOnSuccess } = checkoutSlice.actions;

export const selectCheckout = (s: RootState) => s.checkout;
export const selectCheckoutProvider = (s: RootState) => s.checkout.provider;
export const selectCheckoutStatus = (s: RootState) => s.checkout.status;

export default checkoutSlice.reducer;