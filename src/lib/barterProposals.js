/**
 * Barter proposals: reading them from the server, and how the page tabs,
 * searches, sorts and counts them.
 */
import { getIdentifier } from "@/lib/dashboardUtils";

export const BARTER_TABS = [
  { key: "all", label: "All Proposals" },
  { key: "sent", label: "Sent" },
  { key: "received", label: "Received" },
];

const normalizeId = (value) => (value === undefined || value === null ? null : String(value));

const getListingOwnerId = (listing) => {
  if (!listing) return null;
  return normalizeId(
    getIdentifier(listing.owner) ||
      listing.ownerId ||
      listing.farmerId ||
      listing.sellerId ||
      getIdentifier(listing.farmer) ||
      getIdentifier(listing.seller) ||
      (typeof listing.owner === "string" || typeof listing.owner === "number" ? listing.owner : null),
  );
};

/** The requests in a response, whichever shape the endpoint used. */
export const extractBarterRequests = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];
  const candidates = [
    response.barterRequests,
    response.barters,
    response.requests,
    response.items,
    response.data?.barterRequests,
    response.data?.barters,
    response.data?.requests,
    response.data,
  ];
  return candidates.find(Array.isArray) || [];
};

/** A request as the page uses it, seen from the signed-in user's side. */
export const normalizeBarterRequest = (request, currentUserId) => {
  const requester = request.requester || request.requestedBy || request.sender || {};
  const targetListing = request.targetListing || request.listing || {};
  const targetOwner = targetListing.owner || request.targetOwner || request.listingOwner || {};
  const offeredListing = request.offeredListing || request.sourceListing || {};

  const requesterId = normalizeId(
    getIdentifier(requester) || request.requesterId || request.requestedById || request.senderId || null,
  );
  const targetOwnerId = normalizeId(
    getIdentifier(targetOwner) || getListingOwnerId(targetListing) || request.targetOwnerId || null,
  );

  const status = (request.status || "PENDING").toLowerCase();
  const me = normalizeId(currentUserId);
  const isSent = Boolean(me && requesterId === me);
  const isReceived = Boolean(me && targetOwnerId === me);
  const direction = isSent ? "sent" : isReceived ? "received" : "all";

  return {
    id: request.id || request._id,
    status,
    direction,
    isSent,
    isReceived,
    canAcceptReject: isReceived && status === "pending",
    canCancel: isSent && status === "pending",
    requesterId,
    targetOwnerId,
    targetListing,
    offeredListing,
    offeredImages: Array.isArray(request.images) ? request.images : [],
    offeredDescription: request.offeredDescription || "",
    offeredQuantity: request.offeredQuantity || 0,
    message:
      request.message || request.note || request.notes || request.requestMessage || request.comment || "",
    requesterName: requester.fullName || requester.name || requester.username || "Unknown",
    requesterAvatar: requester.profilePhotoUrl || requester.avatarUrl || requester.avatar || null,
    targetOwnerName: targetOwner.fullName || targetOwner.name || targetOwner.username || "Unknown",
    createdAt: request.createdAt || request.updatedAt || new Date().toISOString(),
  };
};

export const normalizeBarterRequests = (response, currentUserId) =>
  extractBarterRequests(response)
    .map((request) => normalizeBarterRequest(request, currentUserId))
    .filter((request) => request.id);

export const filterByTab = (requests, tab) =>
  requests.filter((request) => {
    if (tab === "sent") return request.direction === "sent";
    if (tab === "received") return request.direction === "received";
    return true;
  });

/** Requests mentioning the query in an item, a person or the message. */
export const searchRequests = (requests, query) => {
  const q = query.toLowerCase().trim();
  if (!q) return requests;
  return requests.filter(
    (req) =>
      req.targetListing?.title?.toLowerCase()?.includes(q) ||
      req.offeredListing?.title?.toLowerCase()?.includes(q) ||
      req.offeredDescription?.toLowerCase()?.includes(q) ||
      req.requesterName?.toLowerCase()?.includes(q) ||
      req.targetOwnerName?.toLowerCase()?.includes(q) ||
      req.message?.toLowerCase()?.includes(q),
  );
};

export const sortNewestFirst = (requests) =>
  [...requests].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

export const countRequests = (requests) => ({
  total: requests.length,
  sent: requests.filter((r) => r.direction === "sent").length,
  received: requests.filter((r) => r.direction === "received").length,
  pending: requests.filter((r) => r.status === "pending").length,
  accepted: requests.filter((r) => r.status === "accepted").length,
  rejected: requests.filter((r) => r.status === "rejected").length,
});

/** The count shown on a tab. */
export const countForTab = (stats, key) => {
  if (key === "all") return stats.total;
  if (key === "sent") return stats.sent;
  if (key === "received") return stats.received;
  return null;
};

/** The proposals split into a left and a right column, the left taking the extra one. */
export const splitIntoColumns = (items) => {
  const half = Math.ceil(items.length / 2);
  return [items.slice(0, half), items.slice(half)];
};
