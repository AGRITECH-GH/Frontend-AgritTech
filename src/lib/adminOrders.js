/**
 * Every order on the platform, as the admin's orders report lists them.
 */
import { formatCurrency, getOrderItems } from "@/lib/orderUtils";
import { formatOrderNumber, STATUS_FILTERS } from "@/lib/orderList";
import { formatShortDate } from "@/lib/farmerDashboard";

/** The statuses the backend knows, and "all" as the empty choice. */
export const ORDER_STATUS_FILTERS = STATUS_FILTERS.map((filter) =>
  filter.value ? filter : { ...filter, label: "All statuses" },
);

export const ORDER_PAGE_SIZES = [10, 20, 50];

export const ORDERS_LOAD_ERROR =
  "We couldn't load the orders. Check your connection and try again.";

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** The orders in a reply, whichever shape it has. */
export const extractOrders = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [
    response.orders,
    response.items,
    response.data?.orders,
    response.data?.items,
    response.data,
  ];
  return candidates.find(Array.isArray) || [];
};

/**
 * The page, page size, total and page count, filling gaps from what was
 * asked. There is always at least one page, even with no orders.
 */
export const readOrderPagination = (
  response,
  fallbackPage,
  fallbackLimit,
  totalItems,
) => {
  const pagination = response?.pagination || response?.data?.pagination || {};

  const page = toNumber(pagination.page, fallbackPage);
  const limit = toNumber(pagination.limit, fallbackLimit);
  const total = toNumber(pagination.total, totalItems);
  const totalPages = Math.max(
    1,
    toNumber(pagination.totalPages, Math.ceil(total / Math.max(1, limit))),
  );

  return { page, limit, total, totalPages };
};

/** "Tomatoes", "Tomatoes + 2 more", or "—" with no items. */
export const describeOrderItems = (order) => {
  const names = getOrderItems(order).map((item) => item.name);
  if (names.length === 0) return "—";
  return names.length === 1
    ? names[0]
    : `${names[0]} + ${names.length - 1} more`;
};

/** What one row of the report shows. */
export const describeOrderRow = (order) => {
  const id = order.id || order._id || "";
  const amount = order.totalPrice ?? order.total ?? order.amount;
  const buyer = order.buyer || {};

  return {
    id,
    number: id ? `#${formatOrderNumber(id)}` : "—",
    buyerName: buyer.fullName || buyer.name || "—",
    buyerEmail: buyer.email || "",
    items: describeOrderItems(order),
    amount:
      amount == null || !Number.isFinite(Number(amount))
        ? "—"
        : formatCurrency(amount),
    status: order.status || "",
    date: formatShortDate(order.createdAt || order.created_at) || "—",
  };
};
