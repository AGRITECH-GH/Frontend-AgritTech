/**
 * The farmer dashboard: which listings, orders and barter offers it shows,
 * and how it describes them.
 */
import { isOwnedByUser, toArray } from "@/lib/dashboardUtils";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";

export const DASHBOARD_PRODUCT_LIMIT = 5;

const describeStockLevel = (percentRemaining) => {
  if (percentRemaining >= 70) return { trend: "Stable", trendDir: "stable" };
  if (percentRemaining >= 30) return { trend: "Medium", trendDir: "down" };
  return { trend: "Low", trendDir: "down" };
};

/** A listing as a row of the Active Products table. */
export const normalizeListingForDashboard = (listing) => {
  const quantity = Number(listing.quantity) || 0;
  const available = Number(listing.quantityAvailable) || 0;
  const percentRemaining = quantity > 0 ? (available / quantity) * 100 : 0;

  return {
    id: listing.id || listing._id,
    name: listing.title || "Unnamed Product",
    stock: `${available} ${listing.unit || "KG"}`,
    price: `₵${(Number(listing.pricePerUnit) || 0).toFixed(2)}`,
    ...describeStockLevel(percentRemaining),
    imageUrl: getPrimaryListingImageUrl(listing) || null,
  };
};

/** The farmer's own listings, the first few, as table rows. */
export const pickDashboardProducts = (response, userId) =>
  toArray(response?.listings)
    .filter((listing) => isOwnedByUser(listing, userId))
    .slice(0, DASHBOARD_PRODUCT_LIMIT)
    .map(normalizeListingForDashboard);

/** The barter requests in a response, whichever shape the endpoint used. */
export const extractBarterOffers = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [
    response.barter,
    response.barterRequests,
    response.barters,
    response.requests,
    response.items,
    response.data?.barterRequests,
    response.data?.requests,
    response.data,
  ];

  return candidates.find(Array.isArray) || [];
};

/** Whether a request asks for one of the farmer's listings. */
const isIncomingOffer = (request, userId) => {
  const listing = request.targetListing || request.listing || {};
  const owner = listing.owner || request.targetOwner || request.listingOwner || {};
  return isOwnedByUser({ owner, ...listing }, userId);
};

const firstName = (...people) => people.map((p) => p?.fullName || p?.name).find(Boolean);

/** A barter request as the dashboard's offer card and details show it. */
export const normalizeDashboardOffer = (request) => ({
  id: request.id || request._id,
  category: "Barter",
  status: (request.status || "PENDING").toLowerCase(),
  description: request.message || request.offeredDescription || "Incoming barter request",
  message: request.message || request.note || request.notes || "",
  offeredDescription: request.offeredDescription || "",
  offeredQuantity: request.offeredQuantity || 0,
  requesterName: firstName(request.requester, request.requestedBy, request.sender) || "Unknown",
  targetOwnerName: firstName(request.targetOwner, request.listingOwner) || "Unknown",
  offeredListing: request.offeredListing || request.sourceListing || null,
  targetListing: request.targetListing || request.listing || null,
  timeAgo: new Date(request.createdAt || request.updatedAt || Date.now()).toLocaleDateString(),
});

/** Offers other farmers have made for the farmer's listings. */
export const pickIncomingOffers = (response, userId) =>
  extractBarterOffers(response)
    .filter((request) => isIncomingOffer(request, userId))
    .map(normalizeDashboardOffer);

/** The latest two orders, as activity items. */
export const buildRecentActivity = (orders) =>
  orders.slice(0, 2).map((order) => ({
    id: order.id,
    type: "order",
    title: "Order Confirmed",
    detail: `Order #${order.id.slice(0, 8)} - ${order.totalPrice} GHS`,
    timeAgo: new Date(order.createdAt).toLocaleDateString(),
  }));

/** The three figures at the top, each with the page it opens. */
export const buildDashboardStats = ({ productCount, orderCount, offerCount }) => [
  { id: "listings", label: "Active Listings", value: `${productCount} Products`, icon: "tag", to: "/farmer/inventory" },
  { id: "orders", label: "Total Orders", value: `${orderCount} Orders`, icon: "dollar", to: "/orders?status=PENDING" },
  { id: "barter", label: "Barter Offers", value: `${offerCount} Pending`, icon: "repeat", to: "/farmer/proposals" },
];
