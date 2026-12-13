/**
 * The admin refunds page: what it lists, and the wording around sending one.
 */
import { formatCurrency } from "@/lib/orderUtils";
import { formatOrderNumber } from "@/lib/orderList";
import { formatShortDate } from "@/lib/farmerDashboard";

/** Fired on window after a refund is marked as sent, so the sidebar's count follows. */
export const REFUNDS_CHANGED_EVENT = "refunds:changed";

export const REFUND_TABS = [
  { value: "OWED", label: "To send" },
  { value: "SENT", label: "Sent" },
];

export const REFERENCE_MAX_LENGTH = 100;

export const REFUNDS_LOAD_ERROR = "We couldn't load the refunds. Check your connection and try again.";

const listNames = (names) => [...new Set(names.filter(Boolean))].join(", ") || "—";

/** What one row of the table shows. */
export const describeRefund = (refund) => {
  const items = refund.items || [];
  const buyer = refund.order?.buyer || {};
  return {
    id: refund.id,
    orderId: refund.orderId,
    orderNumber: `#${formatOrderNumber(refund.orderId)}`,
    amount: formatCurrency(refund.amount),
    buyerName: buyer.fullName || "—",
    buyerEmail: buyer.email || "",
    items: listNames(items.map((item) => item.listing?.title)),
    sellers: listNames(items.map((item) => item.listing?.seller?.fullName)),
    paymentReference: refund.order?.payment?.paystackReference || "—",
    owedSince: formatShortDate(refund.createdAt) || "—",
    sentOn: formatShortDate(refund.sentAt) || "—",
    sentBy: refund.sentBy?.fullName || "—",
    refundReference: refund.reference || "—",
  };
};

/** "3 refunds to send, GH₵120.50 in total", or that there are none. */
export const describeOwed = ({ count, amount }) =>
  count === 0
    ? "No refunds are waiting."
    : `${count} ${count === 1 ? "refund" : "refunds"} to send, ${formatCurrency(amount)} in total.`;

export const describeNoRefunds = (tab) =>
  tab === "SENT" ? "No refunds have been sent yet." : "No refunds are waiting to be sent.";

/** Why the reference can't be used, or "" when it can. */
export const describeReferenceProblem = (reference) =>
  reference.trim() ? "" : "Enter the refund reference from Paystack.";

/** What to say after marking a refund as sent. */
export const describeRefundSent = ({ buyerNotified }) =>
  buyerNotified
    ? "Refund marked as sent. We emailed the buyer."
    : "Refund marked as sent, but we couldn't email the buyer. Let them know yourself.";
