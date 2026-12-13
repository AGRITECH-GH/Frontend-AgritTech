/**
 * The farmer's sales ledger: turning orders into ledger entries (only the
 * farmer's own part of each order), the figures above the table, and
 * searching, filtering and paging.
 */
import { formatShortDate } from "@/lib/farmerDashboard";
import { describeAmount } from "@/lib/marketplaceListings";
import { formatOrderNumber } from "@/lib/orderList";
import { formatCurrency, getOrderItems, getStatusMeta } from "@/lib/orderUtils";

export const LEDGER_PAGE_SIZE = 10;

/** How many orders to ask for at a time, and how many pages at most. */
export const ORDERS_PER_REQUEST = 100;
export const MAX_ORDER_PAGES = 50;

/** "12:10" */
export const formatLedgerTime = (value) =>
  new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "1,200.00" */
export const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const placedAt = (order) => {
  const value = order?.createdAt || order?.created_at || order?.updatedAt || order?.updated_at;
  const date = value ? new Date(value) : new Date(NaN);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/**
 * The items of an order that this farmer sold. When no item says who sold
 * it, all of them count: the server only sends a farmer their own orders.
 */
const itemsSoldBy = (items, sellerId) => {
  if (!sellerId || !items.some((item) => item.sellerId)) return items;
  return items.filter((item) => item.sellerId === String(sellerId));
};

/** "Tomatoes", or "Tomatoes + 2 more". */
const describeItems = (items) => {
  if (items.length === 0) return "Order";
  const more = items.length - 1;
  return more > 0 ? `${items[0].name} + ${more} more` : items[0].name;
};

/** "4 crates" when every item shares a unit, otherwise "3 items". */
const describeQuantity = (items) => {
  if (items.length === 0) return "";
  const units = new Set(items.map((item) => String(item.unit || "").toUpperCase()));
  if (units.size === 1 && !units.has("")) {
    const total = items.reduce((sum, item) => sum + item.quantity, 0);
    return describeAmount(Number(total.toFixed(2)), items[0].unit);
  }
  return `${items.length} item${items.length === 1 ? "" : "s"}`;
};

/** One order as a row of this farmer's ledger. */
export const toLedgerEntry = (order, sellerId) => {
  const placed = placedAt(order);
  const allItems = getOrderItems(order);
  const items = itemsSoldBy(allItems, sellerId);
  const id = String(order?._id || order?.id || order?.orderId || order?.reference || "");
  const orderTotal = toNumber(order?.totalPrice ?? order?.total ?? order?.amount ?? order?.subtotal);
  const isWholeOrder = items.length === allItems.length;

  return {
    id,
    orderNumber: formatOrderNumber(id),
    placedAt: placed.toISOString(),
    date: formatShortDate(placed),
    time: formatLedgerTime(placed),
    name: describeItems(items),
    quantity: describeQuantity(items),
    image: items.find((item) => item.image)?.image || "",
    totalPrice:
      isWholeOrder && orderTotal > 0 ? orderTotal : items.reduce((sum, item) => sum + item.totalPrice, 0),
    status: String(order?.status || "PENDING").toUpperCase(),
    paymentStatus: String(order?.payment?.status || order?.paymentStatus || "").toUpperCase(),
  };
};

const ordersIn = (response) => {
  const orders = response?.orders ?? response?.data?.orders ?? response?.data ?? [];
  return Array.isArray(orders) ? orders : [];
};

/**
 * Every one of the farmer's orders, asking page after page until the
 * server says there are no more.
 */
export const fetchAllOrders = async (getMyOrders) => {
  const orders = [];
  for (let page = 1; page <= MAX_ORDER_PAGES; page += 1) {
    const response = await getMyOrders({ page, limit: ORDERS_PER_REQUEST });
    const batch = ordersIn(response);
    orders.push(...batch);
    const totalPages = Number(response?.pagination?.totalPages) || 1;
    if (batch.length === 0 || page >= totalPages) break;
  }
  return orders;
};

/** Whether the entry's money has come in: paid, not cancelled, not waiting. */
export const isCountedSale = ({ status, paymentStatus }) => {
  if (status === "CANCELLED" || status === "PENDING" || paymentStatus === "PENDING") return false;
  return paymentStatus === "SUCCESS" || status === "DELIVERED" || status === "DISPATCHED";
};

/** Whether the buyer still has to pay for the entry. */
export const isAwaitingPayment = ({ status, paymentStatus }) =>
  status !== "CANCELLED" &&
  (status === "PENDING" ||
    paymentStatus === "PENDING" ||
    (status === "CONFIRMED" && Boolean(paymentStatus) && paymentStatus !== "SUCCESS"));

export const sumSales = (entries) =>
  entries.filter(isCountedSale).reduce((sum, entry) => sum + entry.totalPrice, 0);

/** The three figures above the table. */
export const summariseLedger = (entries) => [
  { id: "sales", label: "Total Sales", value: formatCurrency(sumSales(entries)), icon: "sales" },
  { id: "pending", label: "Pending Payments", value: `${entries.filter(isAwaitingPayment).length}`, icon: "pending" },
  { id: "transactions", label: "Total Transactions", value: `${entries.length}`, icon: "transactions" },
];

export const STATUS_FILTERS = [
  { value: "all", label: "All statuses", matches: () => true },
  { value: "awaiting", label: "Awaiting payment", matches: isAwaitingPayment },
  { value: "paid", label: "Paid", matches: isCountedSale },
  { value: "cancelled", label: "Cancelled", matches: (entry) => entry.status === "CANCELLED" },
];

export const EMPTY_FILTERS = { query: "", from: "", to: "", status: "all" };

export const hasActiveFilters = (filters) =>
  Boolean(filters.query.trim() || filters.from || filters.to || filters.status !== "all");

/** A "YYYY-MM-DD" day as a moment in local time: its start, or its very end. */
const dayBoundary = (day, end) => new Date(`${day}T${end ? "23:59:59.999" : "00:00:00"}`).getTime();

const matchesQuery = (entry, query) => {
  const q = query.toLowerCase().trim();
  return !q || entry.name.toLowerCase().includes(q) || entry.id.toLowerCase().includes(q);
};

const matchesDates = (entry, { from, to }) => {
  const placed = new Date(entry.placedAt).getTime();
  if (from && placed < dayBoundary(from, false)) return false;
  if (to && placed > dayBoundary(to, true)) return false;
  return true;
};

const statusFilterFor = (value) => STATUS_FILTERS.find((filter) => filter.value === value) ?? STATUS_FILTERS[0];

/** The entries that match the search, the dates and the status chosen. */
export const filterLedger = (entries, filters) => {
  const status = statusFilterFor(filters.status);
  return entries.filter(
    (entry) => matchesQuery(entry, filters.query) && matchesDates(entry, filters) && status.matches(entry),
  );
};

export const countPages = (count) => Math.max(1, Math.ceil(count / LEDGER_PAGE_SIZE));

export const pageOf = (entries, page) => entries.slice((page - 1) * LEDGER_PAGE_SIZE, page * LEDGER_PAGE_SIZE);

/** The first and last position shown on a page, counted from 1. */
export const describeShown = (page, shownCount, totalCount) => ({
  from: shownCount === 0 ? 0 : (page - 1) * LEDGER_PAGE_SIZE + 1,
  to: Math.min(page * LEDGER_PAGE_SIZE, totalCount),
});

/**
 * The page buttons to offer: every page when there are five or fewer,
 * otherwise the first, the last and the ones beside the current page, with
 * "..." where pages are left out.
 */
export const listPageButtons = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = [...new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1])]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  return pages.flatMap((page, i) => (i > 0 && page - pages[i - 1] > 1 ? ["...", page] : [page]));
};

const formatDay = (day) => formatShortDate(new Date(`${day}T00:00:00`));

/** "1 Nov 2026 – 30 Nov 2026", "From 1 Nov 2026", "Until …" or "All dates". */
export const describeDateRange = ({ from, to }) => {
  if (from && to) return `${formatDay(from)} – ${formatDay(to)}`;
  if (from) return `From ${formatDay(from)}`;
  if (to) return `Until ${formatDay(to)}`;
  return "All dates";
};

export const describeStatusFilter = (value) => statusFilterFor(value).label;

export const statusLabel = (status) => getStatusMeta(status).label;
