/**
 * The farmer's sales ledger: turning orders into ledger entries, the
 * figures above the table, searching and paging.
 */

export const LEDGER_PAGE_SIZE = 4;

const DATE_FORMAT = { month: "short", day: "2-digit", year: "numeric" };
const TIME_FORMAT = { hour: "2-digit", minute: "2-digit" };

export const formatLedgerDate = (value) => new Date(value).toLocaleDateString("en-US", DATE_FORMAT);

export const formatLedgerTime = (value) => new Date(value).toLocaleTimeString("en-US", TIME_FORMAT);

/** "₵1,200.00" */
export const formatCedis = (amount) => `₵${formatAmount(amount)}`;

/** "1,200.00", for places that draw the currency sign apart. */
export const formatAmount = (amount) => amount.toLocaleString("en-US", { minimumFractionDigits: 2 });

const itemsOf = (order) => {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.orderItems)) return order.orderItems;
  return [];
};

const unitOf = (item) => item?.unit || item?.unitType || item?.unitOfMeasure || "";

/** "10 KG": every item's quantity added up, in the first item's unit. */
export const describeQuantity = (items) => {
  if (!Array.isArray(items) || items.length === 0) return "1";

  const total = items.reduce((sum, item) => {
    const quantity = Number(item?.quantity ?? item?.qty ?? 0);
    return sum + (Number.isFinite(quantity) ? quantity : 0);
  }, 0);
  const unit = unitOf(items[0]);

  return `${total || 1}${unit ? ` ${unit}` : ""}`;
};

const orderIdOf = (order) => order?._id || order?.id || order?.orderId || order?.reference;

const placedAt = (order) => {
  const value = order?.createdAt || order?.created_at || order?.updatedAt || order?.updated_at;
  return value ? new Date(value) : new Date();
};

const priceOf = (order) => {
  const price = Number(order?.totalPrice ?? order?.total ?? order?.amount ?? order?.subtotal ?? 0);
  return Number.isFinite(price) ? price : 0;
};

/** One order as a row of the ledger. */
export const toLedgerEntry = (order) => {
  const placed = placedAt(order);
  const items = itemsOf(order);
  const first = items[0] || {};

  return {
    id: String(orderIdOf(order) || ""),
    date: formatLedgerDate(placed),
    time: formatLedgerTime(placed),
    name: first?.productName || first?.name || first?.title || "Order",
    trxId: String(orderIdOf(order) || "N/A"),
    quantity: describeQuantity(items),
    totalPrice: priceOf(order),
    status: String(order?.status || "PENDING").toLowerCase(),
    paymentStatus: String(order?.payment?.status || order?.paymentStatus || "").toLowerCase(),
  };
};

/** The ledger entries in an orders response, whichever shape it has. */
export const readLedgerEntries = (response) => {
  const orders = response?.orders ?? response?.data?.orders ?? response?.data ?? [];
  return Array.isArray(orders) ? orders.map(toLedgerEntry) : [];
};

/** Whether the entry's money has come in: paid, not cancelled, not waiting. */
export const isCountedSale = ({ status, paymentStatus }) => {
  if (status === "cancelled" || status === "pending" || paymentStatus === "pending") return false;
  return paymentStatus === "success" || status === "delivered" || status === "dispatched";
};

/** Whether the buyer still has to pay for the entry. */
export const isAwaitingPayment = ({ status, paymentStatus }) =>
  status === "pending" ||
  paymentStatus === "pending" ||
  (status === "confirmed" && Boolean(paymentStatus) && paymentStatus !== "success");

export const sumPrices = (entries) => entries.reduce((sum, entry) => sum + entry.totalPrice, 0);

/** The three figures above the table. */
export const summariseLedger = (entries) => [
  { id: "sales", label: "Total Sales", value: formatCedis(sumPrices(entries.filter(isCountedSale))), icon: "sales" },
  { id: "pending", label: "Pending Payments", value: `${entries.filter(isAwaitingPayment).length}`, icon: "pending" },
  { id: "transactions", label: "Total Transactions", value: `${entries.length}`, icon: "transactions" },
];

/** The entries whose item name or transaction ID holds the query. */
export const searchLedger = (entries, query) => {
  const q = query.toLowerCase().trim();
  if (!q) return entries;
  return entries.filter((entry) => entry.name.toLowerCase().includes(q) || entry.trxId.toLowerCase().includes(q));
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

/** "Dec 01, 2026 - Dec 31, 2026", or "Select range" until both ends are set. */
export const describeDateRange = ({ from, to }) => {
  if (!from || !to) return "Select range";
  return `${formatLedgerDate(from)} - ${formatLedgerDate(to)}`;
};

export const STATUS_BADGES = {
  pending: { label: "PENDING", className: "bg-orange-100 text-orange-600" },
  confirmed: { label: "CONFIRMED", className: "bg-blue-100 text-blue-700" },
  dispatched: { label: "DISPATCHED", className: "bg-violet-100 text-violet-700" },
  delivered: { label: "DELIVERED", className: "bg-green-100 text-green-700" },
  cancelled: { label: "CANCELLED", className: "bg-red-100 text-red-600" },
  completed: { label: "COMPLETED", className: "bg-green-100 text-green-700" },
  failed: { label: "FAILED", className: "bg-red-100 text-red-600" },
};

export const statusBadgeFor = (status) => STATUS_BADGES[status] ?? STATUS_BADGES.pending;
