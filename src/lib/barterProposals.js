/**
 * Barter proposals: reading them from the server, and how the page tabs,
 * searches, sorts and counts them.
 */
import { getIdentifier } from "@/lib/entities";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { describeAmount as describeQuantity } from "@/lib/marketplaceListings";

export const BARTER_TABS = [
  { key: "all", label: "All" },
  { key: "needs-reply", label: "Needs your reply" },
  { key: "sent", label: "Sent" },
  { key: "received", label: "Received" },
];

export const STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const firstImageUrl = (images) => {
  const first = Array.isArray(images) ? images[0] : null;
  if (typeof first === "string") return first;
  return first?.imageUrl || first?.url || null;
};

/** "20 kg", or "20" when the unit isn't known. */
const describeAmount = (quantity, unit) => (quantity ? describeQuantity(quantity, unit) : "");

/** What the requester offers: a listing of theirs, or something described. */
const describeOfferedItem = (request, offeredListing) => ({
  title: offeredListing?.title || request.offeredDescription || "Not specified",
  amount: describeAmount(request.offeredQuantity, offeredListing?.unit || request.offeredUnit),
  imageUrl: getPrimaryListingImageUrl(offeredListing) || firstImageUrl(request.images),
});

/** The listing asked for; older offers don't say how much of it. */
const describeRequestedItem = (request, targetListing) => ({
  title: targetListing?.title || "Not specified",
  amount: describeAmount(request.requestedQuantity, targetListing?.unit),
  imageUrl: getPrimaryListingImageUrl(targetListing) || null,
});

export const normalizeId = (value) => (value === undefined || value === null ? null : String(value));

/** Whose listing this is, as a string id, whichever field the server used. */
export const getListingOwnerId = (listing) => {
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

/** The sender can withdraw an open offer; either side can call off an accepted trade. */
export const canCancelRequest = ({ status, isSent, isReceived }) =>
  status === "pending" ? isSent : status === "accepted" && (isSent || isReceived);

/** A request as the page uses it, seen from the signed-in user's side. */
export const normalizeBarterRequest = (request, currentUserId) => {
  const requester = request.requester || request.requestedBy || request.sender || {};
  const targetListing = request.targetListing || request.listing || {};
  const targetOwner =
    targetListing.owner || targetListing.seller || request.targetOwner || request.listingOwner || {};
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

  const requesterName = requester.fullName || requester.name || requester.username || "Unknown";
  const targetOwnerName = targetOwner.fullName || targetOwner.name || targetOwner.username || "Unknown";
  const offered = describeOfferedItem(request, request.offeredListing || request.sourceListing);
  const requested = describeRequestedItem(request, request.targetListing || request.listing);
  // Seen from the signed-in user's side: what they give and what they get.
  const sides = isSent
    ? { give: offered, get: requested }
    : isReceived
      ? { give: requested, get: offered }
      : null;

  return {
    id: request.id || request._id,
    status,
    direction,
    isSent,
    isReceived,
    canAcceptReject: isReceived && status === "pending",
    canCancel: canCancelRequest({ status, isSent, isReceived }),
    requesterId,
    targetOwnerId,
    targetListing,
    offeredListing,
    offeredImages: Array.isArray(request.images) ? request.images : [],
    offeredDescription: request.offeredDescription || "",
    offeredQuantity: request.offeredQuantity || 0,
    message:
      request.message || request.note || request.notes || request.requestMessage || request.comment || "",
    requesterName,
    requesterAvatar: requester.profilePhotoUrl || requester.avatarUrl || requester.avatar || null,
    targetOwnerName,
    otherPartyId: isSent ? targetOwnerId : requesterId,
    otherPartyName: isSent ? targetOwnerName : requesterName,
    otherPartyAvatar: isSent ? targetOwner.profilePhotoUrl || null : requester.profilePhotoUrl || requester.avatarUrl || null,
    offered,
    requested,
    sides,
    needsReply: isReceived && status === "pending",
    createdAt: request.createdAt || request.updatedAt || new Date().toISOString(),
  };
};

export const normalizeBarterRequests = (response, currentUserId) =>
  extractBarterRequests(response)
    .map((request) => normalizeBarterRequest(request, currentUserId))
    .filter((request) => request.id);

export const filterByTab = (requests, tab) =>
  requests.filter((request) => {
    if (tab === "needs-reply") return request.needsReply;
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

/** How many proposals each tab holds. */
export const countRequests = (requests) => ({
  all: requests.length,
  "needs-reply": requests.filter((r) => r.needsReply).length,
  sent: requests.filter((r) => r.direction === "sent").length,
  received: requests.filter((r) => r.direction === "received").length,
});

/** "Sent to Yaw Asante", "From Kofi Boateng". */
export const describeDirection = (proposal) =>
  proposal.isSent ? `Sent to ${proposal.otherPartyName}` : `From ${proposal.otherPartyName}`;

/** A status change, and how to confirm it. */
export const STATUS_ACTIONS = {
  accepted: {
    button: "Accept",
    title: "Accept this trade?",
    confirm: "Accept trade",
    keep: "Not yet",
    done: (p) => `You accepted ${p.otherPartyName}'s proposal. Message them to arrange the exchange.`,
  },
  rejected: {
    button: "Reject",
    title: "Reject this proposal?",
    confirm: "Reject proposal",
    keep: "Keep it",
    done: (p) => `You rejected ${p.otherPartyName}'s proposal.`,
  },
  cancelled: {
    button: "Cancel proposal",
    title: "Cancel this proposal?",
    confirm: "Cancel proposal",
    keep: "Keep it",
    done: (p) => `You cancelled your proposal to ${p.otherPartyName}.`,
  },
};

const CALL_OFF_ACTION = {
  button: "Call off trade",
  title: "Call off this trade?",
  confirm: "Call off trade",
  keep: "Keep it",
  done: (p) => `You called off the trade with ${p.otherPartyName}.`,
};

/** The wording for a change: cancelling means something else once a trade is accepted. */
export const getStatusAction = (proposal, status) =>
  status === "cancelled" && proposal.status === "accepted" ? CALL_OFF_ACTION : STATUS_ACTIONS[status];

/** What confirming a change will do, in the user's terms. */
export const describeStatusChange = (proposal, status) => {
  const { give, get } = proposal.sides || { give: proposal.requested, get: proposal.offered };
  const giving = [give.amount, give.title].filter(Boolean).join(" ");
  const getting = [get.amount, get.title].filter(Boolean).join(" ");
  if (status === "accepted") {
    return `You agree to give ${giving} for ${getting}. ${proposal.otherPartyName} will see that you accepted. Both amounts are set aside, so nobody else can buy them.`;
  }
  if (proposal.status === "accepted") {
    return `The trade of ${giving} for ${getting} is called off and the stock goes back on sale. Only do this if you haven't exchanged the goods.`;
  }
  if (status === "rejected") return `${proposal.otherPartyName} will see that you rejected their offer of ${getting}.`;
  return `${proposal.otherPartyName} will no longer see your offer of ${giving}.`;
};

/** A load failure in plain words. */
export const describeLoadError = (err) =>
  err?.status
    ? "We couldn't load your barter proposals. Please try again."
    : "We couldn't reach FarmBridge. Check your connection and try again.";

/** A failed change: the server's reason when it gave one the user can act on. */
export const describeUpdateError = (err) => {
  if (!err?.status) return "We couldn't reach FarmBridge, so nothing changed. Check your connection and try again.";
  if ([400, 403, 409].includes(err.status) && err.message) return err.message;
  if (err.status === 404) return "This proposal no longer exists. Refresh the page to see your current proposals.";
  return "We couldn't update this proposal. Please try again.";
};
