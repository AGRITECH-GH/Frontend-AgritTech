// What checkout shows, sends and remembers. The payment pages read the
// pending payment back when Paystack returns the buyer.
import { paymentsService } from "@/lib";
import { formatUnit } from "@/lib/marketplaceListings";
import { formatCartCurrency, getCartItemListing } from "@/lib/cartPricing";

export const PAYMENT_METHODS = [
  {
    value: "CASH_ON_DELIVERY",
    label: "Cash on delivery",
    description: "Pay the farmer when your order arrives.",
  },
  {
    value: "PAY_ONLINE",
    label: "Pay online",
    description: "Pay now with Paystack.",
  },
];

export const DEFAULT_PAYMENT_METHOD = "CASH_ON_DELIVERY";

export const isOnlinePayment = (paymentMethod) => paymentMethod === "PAY_ONLINE";

// The server refuses longer values.
export const DELIVERY_ADDRESS_MAX_LENGTH = 300;
export const NOTES_MAX_LENGTH = 500;

/** Show a character count once this much of the limit is used. */
export const COUNTER_FROM = 0.8;

/** Problems with the delivery details, by field; empty when there are none. */
export const validateCheckoutDetails = ({ deliveryAddress, notes }) => {
  const errors = {};
  const address = deliveryAddress.trim();
  if (!address) errors.deliveryAddress = "Enter the address the order should go to.";
  else if (address.length > DELIVERY_ADDRESS_MAX_LENGTH) {
    errors.deliveryAddress = `Keep the address to ${DELIVERY_ADDRESS_MAX_LENGTH} characters.`;
  }
  if (notes.trim().length > NOTES_MAX_LENGTH) {
    errors.notes = `Keep the notes to ${NOTES_MAX_LENGTH} characters.`;
  }
  return errors;
};

/** The body for POST /api/orders; empty notes are left out. */
export const buildOrderRequest = ({ paymentMethod, deliveryAddress, notes }) => ({
  paymentMethod,
  deliveryAddress: deliveryAddress.trim(),
  ...(notes.trim() ? { notes: notes.trim() } : {}),
});

export const readOrderId = (response) =>
  response?.order?._id || response?.order?.id || "";

/** "2 bags × GH₵50.00 / bag", or "2 × GH₵50.00" when the item has no unit. */
export const describeCheckoutQuantity = (quantity, unitPrice, rawUnit) => {
  const unit = formatUnit(rawUnit);
  const price = formatCartCurrency(unitPrice);
  if (!unit) return `${quantity} × ${price}`;
  const plural = quantity !== 1 && unit !== "kg" ? "s" : "";
  return `${quantity} ${unit}${plural} × ${price} / ${unit}`;
};

/** Every farmer selling something in the cart, once each. */
export const listCartSellers = (items) => [
  ...new Set(
    items
      .map((item) => getCartItemListing(item)?.seller?.fullName)
      .filter(Boolean),
  ),
];

const CONNECTION_PROBLEM = "We couldn't reach FarmBridge. Check your connection and try again.";

const describeIssue = (issue) =>
  typeof issue === "string" ? issue : [issue?.title, issue?.issue].filter(Boolean).join(": ");

/**
 * What went wrong placing the order, in words for the buyer, with the
 * server's list of cart problems when it sent one.
 */
export const describePlaceOrderError = (err) => {
  if (!err?.status) return { message: CONNECTION_PROBLEM, issues: [] };
  const issues = Array.isArray(err.data?.issues) ? err.data.issues.map(describeIssue).filter(Boolean) : [];
  if (issues.length) {
    return {
      message: "Some items in your cart have changed. Update your cart, then place the order again.",
      issues,
      backToCart: true,
    };
  }
  if (err.status === 403 && err.data?.isVerified === false) {
    return { message: "Verify your email address before placing an order.", issues: [] };
  }
  if (err.status === 429) {
    return { message: "Too many orders in a short time. Wait a few minutes and try again.", issues: [] };
  }
  if (err.status === 400 && /cart is empty/i.test(err.message || "")) {
    return {
      message: "Your cart is empty. If you placed this order already, you'll find it in your orders.",
      issues: [],
    };
  }
  if (err.status === 400 && err.message) return { message: err.message, issues: [] };
  return { message: "We couldn't place your order. Please try again.", issues: [] };
};

/** Why an online payment couldn't start, in words for the buyer. */
export const describePaymentStartError = (err) => {
  if (err && !err.status && err.name !== "PaymentStartError") return CONNECTION_PROBLEM;
  if (err?.status === 400 && err.message) return err.message;
  return "We couldn't start the payment. Please try again.";
};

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

/**
 * Starts Paystack for an order and sends the buyer there. Throws when the
 * server gives no payment page.
 */
export const startOnlinePayment = async (orderId) => {
  const payment = await paymentsService.initializePayment({ orderId });
  if (!payment?.paymentUrl) {
    throw Object.assign(new Error("No payment page was returned."), { name: "PaymentStartError" });
  }
  rememberPendingPayment({ orderId, reference: payment.reference || "", method: "PAY_ONLINE" });
  window.location.assign(payment.paymentUrl);
};
