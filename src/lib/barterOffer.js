/**
 * The create barter form: which listings a farmer can ask for and offer,
 * checking the offer, and what is sent.
 */
import { getIdentifier } from "@/lib/dashboardUtils";
import { getListingOwnerId, normalizeId } from "@/lib/barterProposals";

export const MAX_BARTER_IMAGES = 3;

export const getListingId = (listing) => listing?.id || listing?._id || null;

export const getListingTitle = (listing) =>
  listing?.title || listing?.name || listing?.productName || "Untitled Listing";

export const getListingStock = (listing) => listing.quantityAvailable ?? listing.quantity ?? 0;

/** A listing without a unit reads as KG. */
export const getListingUnit = (listing) => listing.unit || "KG";

/** "20 crate". */
export const describeListingStock = (listing) => `${getListingStock(listing)} ${getListingUnit(listing)}`;

export const getUserId = (user) => normalizeId(getIdentifier(user));

/**
 * The farmer's own listings (to offer) and everyone else's (to ask for).
 * A listing counts as the farmer's own by its owner or by being in their
 * own list.
 */
export const splitBarterListings = (allListings, ownListings, userId) => {
  const own = ownListings.filter((listing) => getListingOwnerId(listing) === userId);
  const ownIds = new Set(own.map((listing) => normalizeId(getListingId(listing))).filter(Boolean));

  const targets = allListings.filter((listing) => {
    const listingId = normalizeId(getListingId(listing));
    const isOwnById = Boolean(listingId && ownIds.has(listingId));
    const isOwnByOwner = Boolean(userId && getListingOwnerId(listing) === userId);
    return !isOwnById && !isOwnByOwner;
  });

  return { own, targets };
};

export const searchListingsByTitle = (listings, term) => {
  const query = term.toLowerCase().trim();
  return listings.filter((listing) => getListingTitle(listing).toLowerCase().includes(query));
};

export const EMPTY_OFFER = {
  targetListingId: "",
  offeredListingId: "",
  offeredQuantity: "",
  message: "",
};

/** Problems with the offer, by field; empty when it can be sent. */
export const validateBarterOffer = (offer) => {
  const errors = {};
  if (!offer.targetListingId) errors.targetListingId = "Please select a listing to barter for.";
  if (!offer.offeredListingId) errors.offeredListingId = "Please select one of your listings.";
  if (!offer.offeredQuantity) errors.offeredQuantity = "Quantity is required.";
  else if (Number(offer.offeredQuantity) <= 0) errors.offeredQuantity = "Quantity must be greater than 0.";
  return errors;
};

export const buildBarterRequest = (offer) => {
  const message = offer.message?.trim();
  return {
    targetListingId: offer.targetListingId,
    offeredListingId: offer.offeredListingId,
    offeredQuantity: Number(offer.offeredQuantity),
    ...(message ? { message } : {}),
  };
};

/** The new proposal's id, whichever shape the response took. */
export const readBarterId = (response) =>
  response?.barterRequest?.id ||
  response?.barter?.id ||
  response?.data?.barterRequest?.id ||
  response?.data?.barter?.id ||
  null;

export const describeCreateBarterError = (err) =>
  err.message || "Failed to create barter request. Please try again.";
