// What checkout sends and remembers. The payment page reads the pending
// payment back when Paystack returns the buyer.

export const PAYMENT_METHODS = [
  { value: "CASH_ON_DELIVERY", label: "Cash on Delivery", icon: "💵" },
  { value: "PAY_ONLINE", label: "Pay Online", icon: "💳" },
];

export const DEFAULT_PAYMENT_METHOD = "CASH_ON_DELIVERY";

export const isOnlinePayment = (paymentMethod) => paymentMethod === "PAY_ONLINE";

/** The body for POST /api/orders; empty notes are left out. */
export const buildOrderRequest = ({ paymentMethod, deliveryAddress, notes }) => ({
  paymentMethod,
  deliveryAddress: deliveryAddress.trim(),
  ...(notes.trim() ? { notes: notes.trim() } : {}),
});

export const readOrderId = (response) =>
  response?.order?._id || response?.order?.id || "";

const PENDING_PAYMENT_KEYS = {
  orderId: "pendingPaymentOrderId",
  reference: "pendingPaymentReference",
  method: "pendingPaymentMethod",
};

export const rememberPendingPayment = ({ orderId, reference, method }) => {
  sessionStorage.setItem(PENDING_PAYMENT_KEYS.orderId, orderId);
  sessionStorage.setItem(PENDING_PAYMENT_KEYS.reference, reference);
  sessionStorage.setItem(PENDING_PAYMENT_KEYS.method, method);
};

export const forgetPendingPayment = () => {
  Object.values(PENDING_PAYMENT_KEYS).forEach((key) => sessionStorage.removeItem(key));
};
