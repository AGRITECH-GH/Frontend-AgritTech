/**
 * The farmer's activity history: their orders and barter offers as one
 * list of events, newest first, each opening the page that handles it.
 */
import { toArray } from "@/lib/entities";
import { formatCurrency } from "@/lib/orderUtils";
import { formatOrderNumber } from "@/lib/orderList";
import {
  describeOrderEventTitle,
  formatShortDate,
} from "@/lib/farmerDashboard";
import {
  extractBarterRequests,
  normalizeBarterRequest,
} from "@/lib/barterProposals";

export const ACTIVITY_FILTERS = [
  { id: "all", label: "All" },
  { id: "order", label: "Orders" },
  { id: "barter", label: "Barter" },
];

export const ACTIVITY_ORDERS_PER_PAGE = 20;

export const ACTIVITY_LOAD_ERROR =
  "We couldn't load your activity. Check your connection and try again.";

/** Which source didn't load, when the other did. */
export const describePartialFailure = ({ ordersFailed, barterFailed }) => {
  if (ordersFailed)
    return "Your orders couldn't be loaded, so only barter offers are shown.";
  if (barterFailed)
    return "Your barter offers couldn't be loaded, so only orders are shown.";
  return null;
};

export const MORE_ORDERS_ERROR = "We couldn't load more orders. Try again.";

const EMPTY_MESSAGES = {
  all: "No activity yet. Your orders and barter offers will show here.",
  order: "No orders yet.",
  barter: "No barter offers yet.",
};

export const describeNoActivity = (filterId) =>
  EMPTY_MESSAGES[filterId] || EMPTY_MESSAGES.all;

export const extractActivityOrders = (res) =>
  toArray(res?.orders ?? res?.data?.orders ?? res?.data ?? res);

/** How many orders there are in all, and whether there are pages still to load. */
export const readOrdersPage = (res, page, loadedCount) => {
  const pagination = res?.pagination || res?.data?.pagination || {};
  const totalPages = Number(pagination.totalPages) || 1;
  const total = Number(pagination.total);
  return {
    total: Number.isFinite(total) && total >= loadedCount ? total : loadedCount,
    hasMore: page < totalPages,
  };
};

/** "6 Dec 2026" and "10:00 am". */
export const formatActivityTime = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };
  return {
    date: formatShortDate(d),
    time: d.toLocaleTimeString("en-GH", { hour: "2-digit", minute: "2-digit" }),
  };
};

const orderEvent = (order) => {
  const status = String(order.status || "PENDING").toUpperCase();
  const buyer = order.buyer?.fullName;
  const amount = formatCurrency(order.totalPrice ?? order.totalAmount ?? 0);
  return {
    id: `order-${order.id}`,
    kind: "order",
    style: status === "CANCELLED" ? "order_cancelled" : "order",
    title: describeOrderEventTitle(status),
    detail: `#${formatOrderNumber(order.id)} · ${amount}${buyer ? ` from ${buyer}` : ""}`,
    note: "",
    iso: order.createdAt || order.updatedAt || "",
    to: `/orders/${order.id}`,
  };
};

const BARTER_TITLES = {
  pending: "Barter offer",
  accepted: "Barter accepted",
  rejected: "Barter declined",
  cancelled: "Barter cancelled",
};

const BARTER_STYLES = {
  accepted: "barter_accepted",
  rejected: "barter_rejected",
};

const known = (value) =>
  value && value !== "Unknown" && value !== "Not specified" ? value : "";

/** "Yaw Darko offered maize for your Yams", "You offered Cassava for Kwame's Okra". */
export const describeBarterTrade = (proposal) => {
  const offered = known(proposal.offered.title);
  const wanted = known(proposal.requested.title) || "a listing";
  const what = offered ? offered : "a trade";

  if (proposal.isSent) {
    const owner = known(proposal.targetOwnerName);
    return `You offered ${what} for ${owner ? `${owner}'s ` : ""}${wanted}`;
  }
  const requester = known(proposal.requesterName) || "Someone";
  return `${requester} offered ${what} for ${proposal.isReceived ? "your " : ""}${wanted}`;
};

const barterEvent = (raw, proposal) => ({
  id: `barter-${proposal.id}`,
  kind: "barter",
  style: BARTER_STYLES[proposal.status] || "barter_pending",
  title: BARTER_TITLES[proposal.status] || "Barter offer",
  detail: describeBarterTrade(proposal),
  note: proposal.message,
  iso: (proposal.status === "accepted" && raw.agreedAt) || raw.createdAt || "",
  to: "/farmer/proposals",
});

/** The farmer's barter offers as events, seen from their side. */
export const toBarterEvents = (response, userId) =>
  extractBarterRequests(response)
    .map((raw) => barterEvent(raw, normalizeBarterRequest(raw, userId)))
    .filter((event) => event.id !== "barter-undefined");

export const toOrderEvents = (orders) => orders.map(orderEvent);

const newestFirst = (a, b) => new Date(b.iso || 0) - new Date(a.iso || 0);

/**
 * Orders and barter offers as one list, newest first. While older orders
 * are still to load, barter offers older than the last loaded order wait
 * too, so the list never skips back past orders it hasn't shown.
 */
export const mergeActivity = (orderEvents, barterEvents, hasMoreOrders) => {
  const oldestOrder = orderEvents.reduce(
    (oldest, event) => Math.min(oldest, new Date(event.iso || 0)),
    Infinity,
  );
  const barters =
    hasMoreOrders && orderEvents.length > 0
      ? barterEvents.filter((event) => new Date(event.iso || 0) >= oldestOrder)
      : barterEvents;
  return [...orderEvents, ...barters].sort(newestFirst);
};

export const filterActivity = (items, filterId) =>
  filterId === "all" ? items : items.filter((item) => item.kind === filterId);
