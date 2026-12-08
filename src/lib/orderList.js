/**
 * The orders page: the status filter, the moves each role may make on an
 * order, and the wording around them.
 */
import { formatCurrency, STATUS_META } from "@/lib/orderUtils";
import { formatUnit } from "@/lib/marketplaceListings";

export const ORDERS_PAGE_SIZE = 20;

export const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "DISPATCHED", label: "Dispatched" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

/** The filter a farmer's ?status= link asks for, or null to leave the filter as it is. */
export const getFarmerPresetFilter = (role, presetStatus) => {
  if (role !== "FARMER") return null;
  if (!presetStatus) return "";
  const upperPreset = presetStatus.toUpperCase();
  const isKnownStatus = STATUS_FILTERS.some((f) => f.value === upperPreset);
  return isKnownStatus ? upperPreset : null;
};

export const describeNoOrders = (statusFilter) =>
  statusFilter
    ? `No ${STATUS_META[statusFilter]?.label?.toLowerCase()} orders.`
    : "You have no orders yet.";

/** The short number orders are known by: the id's last eight characters. */
export const formatOrderNumber = (id) => String(id || "").slice(-8).toUpperCase();

/**
 * Where a seller can take an order next. Orders only move forward:
 * a delivered or cancelled order is finished, and a dispatched one can
 * no longer be cancelled.
 */
const NEXT_STATUSES = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const SELLER_ROLES = new Set(["FARMER", "AGENT", "ADMIN"]);

/** The statuses this role may move the order to. Buyers may only cancel a pending order. */
export const getAllowedTransitions = (role, status) => {
  if (role === "BUYER") return status === "PENDING" ? ["CANCELLED"] : [];
  if (!SELLER_ROLES.has(role)) return [];
  return NEXT_STATUSES[status] || [];
};

export const ACTION_LABELS = {
  CONFIRMED: "Confirm order",
  DISPATCHED: "Mark as dispatched",
  DELIVERED: "Mark as delivered",
  CANCELLED: "Cancel order",
};

/** What cancelling does, said before the user commits to it. */
export const describeCancelEffect = ({ isBuyer, hasOtherSellers }) => {
  const who = isBuyer ? "The seller won't send it" : "The buyer will be told it's off";
  const others = hasOtherSellers ? " This cancels the whole order, including other sellers' items." : "";
  return `${who}, and the items go back on sale.${others} This can't be undone.`;
};

export const formatPaymentMethod = (method) => (method || "—").replace(/_/g, " ").toLowerCase();

export const readPaymentStatus = (response) =>
  response?.status || response?.payment?.status || response?.paymentStatus || "";

/**
 * Whether a payment check says the payment went through. A payment checked
 * before comes back as "Payment already verified" with the payment itself.
 */
export const isPaymentVerified = (response) =>
  String(response?.status || response?.payment?.status || "").toUpperCase() === "SUCCESS" ||
  /already verified/i.test(response?.message || "");

/** "5 kg × GH₵12.50 / kg" or "2 bags × GH₵50.00 / bag"; without units when the item has none. */
export const describeItemQuantity = (item) => {
  const unit = formatUnit(item.unit);
  const price = formatCurrency(item.unitPrice);
  if (!unit) return `${item.quantity} × ${price}`;
  const plural = item.quantity !== 1 && unit !== "kg" ? "s" : "";
  return `${item.quantity} ${unit}${plural} × ${price} / ${unit}`;
};

/** Every seller in the order, once each: "Kofi Farmer, Esi Agro". */
export const listSellerNames = (order) => {
  const names = [...new Set((order.items || []).map((item) => item.sellerName).filter(Boolean))];
  return names.length ? names.join(", ") : order.sellerName || "";
};

/**
 * The part of an order that belongs to one seller. One checkout makes one
 * order, even across sellers, so a farmer only sees their own items and
 * their subtotal. When the items don't say who sells them, all are shown.
 */
export const getSellerShare = (order, sellerId) => {
  const items = order.items || [];
  const known = sellerId && items.some((item) => item.sellerId);
  const own = known ? items.filter((item) => item.sellerId === String(sellerId)) : items;
  return {
    items: own,
    subtotal: known ? own.reduce((sum, item) => sum + item.totalPrice, 0) : order.total,
    hasOtherSellers: known && own.length < items.length,
  };
};
