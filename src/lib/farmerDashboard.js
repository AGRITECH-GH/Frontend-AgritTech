/**
 * The farmer dashboard: which listings, orders and barter offers it shows,
 * and how it describes them.
 */
import { normalizeBarterRequests } from "@/lib/barterProposals";
import { isOwnedByUser, toArray } from "@/lib/entities";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { describeAmount, describeListingPrice } from "@/lib/marketplaceListings";
import { formatCurrency, getStatusMeta } from "@/lib/orderUtils";

export const DASHBOARD_PRODUCT_LIMIT = 5;
export const DASHBOARD_ACTIVITY_LIMIT = 3;

/** "5 Dec 2026". */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * "5 Dec 2026", "12 Sep 2026"; "" when there's no date. The months are
 * spelt out here because browsers disagree on "Sep" and "Sept".
 */
export const formatShortDate = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

/** How much of a listing is left, in words, with how worried to be. */
export const describeStockLeft = (listing) => {
  const quantity = Number(listing.quantity) || 0;
  const available = Number(listing.quantityAvailable) || 0;
  const percent = quantity > 0 ? (available / quantity) * 100 : 0;
  if (available <= 0) return { label: "Sold out", tone: "danger" };
  if (percent >= 70) return { label: "Plenty left", tone: "good" };
  if (percent >= 30) return { label: "Some left", tone: "neutral" };
  return { label: "Running low", tone: "warning" };
};

/** A listing as a row of the active listings panel. */
export const toDashboardProduct = (listing) => ({
  id: listing.id || listing._id,
  name: listing.title || "Untitled listing",
  stock: describeAmount(Number(listing.quantityAvailable) || 0, listing.unit),
  price: describeListingPrice(listing),
  stockLeft: describeStockLeft(listing),
  imageUrl: getPrimaryListingImageUrl(listing) || null,
});

/** The farmer's own active listings, the first few, as rows. */
export const pickDashboardProducts = (response, userId) =>
  toArray(response?.listings)
    .filter((listing) => isOwnedByUser(listing, userId))
    .filter((listing) => !listing.status || String(listing.status).toUpperCase() === "ACTIVE")
    .slice(0, DASHBOARD_PRODUCT_LIMIT)
    .map(toDashboardProduct);

/** How many items there are in all, from the server's count when it gave one. */
export const readTotal = (response, listKey) => {
  const total = Number(response?.pagination?.total);
  return Number.isFinite(total) ? total : toArray(response?.[listKey]).length;
};

/** Offers other farmers made for the farmer's listings, waiting for a reply. */
export const pickWaitingOffers = (response, userId) =>
  normalizeBarterRequests(response, userId).filter((proposal) => proposal.needsReply);

/** "Kofi Boateng offers 20 kg Yellow maize for your Fresh tomatoes." */
export const describeOffer = (proposal) => {
  const offered = [proposal.offered.amount, proposal.offered.title].filter(Boolean).join(" ");
  return `Offers ${offered} for your ${proposal.requested.title}.`;
};

export const describeOfferDate = (proposal) => formatShortDate(proposal.createdAt);

const ACTIVITY_TITLES = { PENDING: "New order" };

/** "New order", "Order delivered", "Order cancelled". */
export const describeOrderEventTitle = (status) =>
  ACTIVITY_TITLES[status] || `Order ${getStatusMeta(status).label.toLowerCase()}`;

/** The latest orders as activity items, each opening its order. */
export const buildRecentActivity = (orders) =>
  orders.slice(0, DASHBOARD_ACTIVITY_LIMIT).map((order) => {
    const status = String(order.status || "PENDING").toUpperCase();
    const buyer = order.buyer?.fullName;
    return {
      id: order.id,
      status,
      title: describeOrderEventTitle(status),
      detail: `${formatCurrency(order.totalPrice)}${buyer ? ` from ${buyer}` : ""}`,
      date: formatShortDate(order.createdAt),
      to: `/orders/${order.id}`,
    };
  });

/** The three figures at the top, each opening the page it counts. */
export const buildDashboardStats = ({ activeListings, ordersToHandle, offersWaiting }) => [
  { id: "listings", label: "Active listings", value: String(activeListings), icon: "tag", to: "/farmer/inventory" },
  { id: "orders", label: "Orders to handle", value: String(ordersToHandle), icon: "package", to: "/orders?status=PENDING" },
  { id: "barter", label: "Offers waiting", value: String(offersWaiting), icon: "repeat", to: "/farmer/proposals" },
];

export const describeDashboardLoadError = (err) =>
  err?.status
    ? "We couldn't load your dashboard. Please try again."
    : "We couldn't reach FarmBridge. Check your connection and try again.";
