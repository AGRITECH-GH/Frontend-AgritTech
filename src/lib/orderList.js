/**
 * The orders page: the status filter, the actions each role may take on an
 * order, and the wording around them.
 */
import { ALLOWED_TRANSITIONS, STATUS_META } from "@/lib/orderUtils";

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

export const filterOrdersByStatus = (orders, status) =>
  status ? orders.filter((o) => o?.status === status) : orders;

export const describeNoOrders = (statusFilter) =>
  statusFilter
    ? `No ${STATUS_META[statusFilter]?.label?.toLowerCase()} orders.`
    : "You have no orders yet.";

/** The short number orders are known by: the id's last eight characters. */
export const formatOrderNumber = (id) => String(id || "").slice(-8).toUpperCase();

/** The statuses this role may move the order to. Buyers may only cancel a pending order. */
export const getAllowedTransitions = (role, status) =>
  (ALLOWED_TRANSITIONS[role] || []).filter((next) => {
    if (role === "BUYER" && status !== "PENDING") return false;
    return next !== status;
  });

export const formatPaymentMethod = (method) => (method || "—").replace(/_/g, " ").toLowerCase();

export const readPaymentStatus = (response) =>
  response?.status || response?.payment?.status || response?.paymentStatus || "";
