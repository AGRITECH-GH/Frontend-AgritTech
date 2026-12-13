/**
 * The farmer's activity history: their orders and barter offers as one
 * list of events, newest first.
 */
import { toArray } from "@/lib/entities";

export const ACTIVITY_FILTERS = [
  { id: "all", label: "All" },
  { id: "order", label: "Orders" },
  { id: "payment", label: "Payments" },
  { id: "barter", label: "Barter" },
];

export const ACTIVITY_LOAD_ERROR = "Failed to load activity history.";

export const extractActivityOrders = (res) =>
  toArray(res?.orders ?? res?.data?.orders ?? res?.data ?? res);

export const extractBarterOffers = (res) => {
  if (Array.isArray(res)) return res;
  return toArray(
    res?.barterRequests ??
      res?.barters ??
      res?.requests ??
      res?.items ??
      res?.data?.barterRequests ??
      res?.data?.requests ??
      res?.data ??
      [],
  );
};

/** The date and time an event happened, as the list shows them. */
export const formatActivityTime = (iso) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-GH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: d.toLocaleTimeString("en-GH", { hour: "2-digit", minute: "2-digit" }),
  };
};

const BARTER_TITLES = {
  ACCEPTED: "Barter Accepted",
  REJECTED: "Barter Declined",
  CANCELLED: "Barter Cancelled",
  PENDING: "Barter Request",
};

const barterKind = (status) => {
  if (status === "ACCEPTED") return "barter_accepted";
  if (status === "REJECTED") return "barter_rejected";
  return "barter_pending";
};

const orderEvent = (order) => {
  const shortId = (order.id || "").slice(0, 8).toUpperCase();
  const total = `₵${Number(order.totalPrice ?? order.totalAmount ?? 0).toFixed(2)}`;
  return {
    id: `order-${order.id}`,
    filterKey: "order",
    configKey: "order",
    title: "Order Confirmed",
    detail: `Order #${shortId} · ${total}`,
    iso: order.createdAt || order.updatedAt || new Date().toISOString(),
  };
};

const barterEvent = (barter) => {
  const status = (barter.status || "PENDING").toUpperCase();
  return {
    id: `barter-${barter.id}`,
    filterKey: "barter",
    configKey: barterKind(status),
    title: BARTER_TITLES[status] ?? "Barter Request",
    detail:
      barter.message ||
      barter.offeredDescription ||
      barter.description ||
      "Barter exchange proposal",
    iso: barter.createdAt || barter.updatedAt || new Date().toISOString(),
  };
};

/** Orders and barter offers as one list of events, newest first. */
export const buildActivityItems = (orders, barterOffers) =>
  [...orders.map(orderEvent), ...barterOffers.map(barterEvent)].sort(
    (a, b) => new Date(b.iso) - new Date(a.iso),
  );

export const filterActivity = (items, filterId) =>
  filterId === "all"
    ? items
    : items.filter((item) => item.filterKey === filterId);

export const countActivity = (items, filterId) =>
  items.filter((item) => item.filterKey === filterId).length;
