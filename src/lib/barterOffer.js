/**
 * The create barter form: which listings a farmer can ask for and offer,
 * checking the offer, and what is sent.
 */
import { getIdentifier } from "@/lib/entities";
import { getListingOwnerId, normalizeId } from "@/lib/barterProposals";
import { describeAmount } from "@/lib/marketplaceListings";

export const getListingId = (listing) => listing?.id || listing?._id || null;

export const getListingTitle = (listing) =>
  listing?.title || listing?.name || listing?.productName || "Untitled listing";

export const getListingStock = (listing) => Number(listing?.quantityAvailable ?? listing?.quantity ?? 0);

export const describeListingStock = (listing) => describeAmount(getListingStock(listing), listing?.unit);

/** "Kumasi · 20 crates available", leaving out the place when it isn't known. */
export const describeListingDetails = (listing) =>
  [listing?.location, `${describeListingStock(listing)} available`].filter(Boolean).join(" · ");

export const getUserId = (user) => normalizeId(getIdentifier(user));

const isActive = (listing) => !listing?.status || String(listing.status).toUpperCase() === "ACTIVE";

/** The farmer's own listings that can be offered: theirs and still up. */
export const pickOfferableListings = (listings, userId) =>
  listings.filter((listing) => getListingOwnerId(listing) === userId && isActive(listing));

/** Listings the farmer can ask for: anyone else's. */
export const pickTargetListings = (listings, userId) =>
  listings.filter((listing) => !userId || getListingOwnerId(listing) !== userId);

export const SEARCH_DELAY_MS = 300;

export const EMPTY_OFFER = {
  targetListingId: "",
  offeredListingId: "",
  offeredQuantity: "",
  requestedQuantity: "",
  message: "",
};

export const MESSAGE_MAX_LENGTH = 1000;

/** The fields in the order the form shows them, for focusing the first problem. */
export const OFFER_FIELDS = ["requestedQuantity", "offeredListingId", "offeredQuantity", "message"];

const toQuantity = (value) => Number(String(value).trim());

/** Why an amount of this listing can't be traded, or "" when it can. Unknown stock isn't checked. */
const describeQuantityProblem = (value, listing, { missing, tooMuch }) => {
  if (!String(value).trim()) return missing;
  const quantity = toQuantity(value);
  if (!Number.isFinite(quantity) || quantity <= 0) return "Enter a number greater than 0.";
  const hasKnownStock = (listing?.quantityAvailable ?? listing?.quantity) !== undefined;
  return hasKnownStock && quantity > getListingStock(listing) ? tooMuch(describeListingStock(listing)) : "";
};

/** Problems with the offer, by field; empty when it can be sent. */
export const validateBarterOffer = (offer, offeredListing, targetListing) => {
  const errors = {};
  const requestedProblem = describeQuantityProblem(offer.requestedQuantity, targetListing, {
    missing: "Enter how much you want.",
    tooMuch: (stock) => `That's more than they have. You can ask for up to ${stock}.`,
  });
  if (requestedProblem) errors.requestedQuantity = requestedProblem;

  if (!offer.offeredListingId) errors.offeredListingId = "Choose one of your listings to offer.";

  const offeredProblem = describeQuantityProblem(offer.offeredQuantity, offeredListing, {
    missing: "Enter how much you're offering.",
    tooMuch: (stock) => `That's more than you have. You can offer up to ${stock}.`,
  });
  if (offeredProblem) errors.offeredQuantity = offeredProblem;

  if (offer.message.trim().length > MESSAGE_MAX_LENGTH) {
    errors.message = `Keep the message to ${MESSAGE_MAX_LENGTH} characters.`;
  }
  return errors;
};

export const buildBarterRequest = (offer) => {
  const message = offer.message?.trim();
  return {
    targetListingId: offer.targetListingId,
    offeredListingId: offer.offeredListingId,
    offeredQuantity: toQuantity(offer.offeredQuantity),
    requestedQuantity: toQuantity(offer.requestedQuantity),
    ...(message ? { message } : {}),
  };
};

const CONNECTION_PROBLEM = "We couldn't reach FarmBridge. Check your connection and try again.";

export const describeListingsLoadError = (err) =>
  err?.status ? "We couldn't load the listings. Please try again." : CONNECTION_PROBLEM;

const TARGET_GONE = "That listing isn't available any more. Choose another one.";

/** Why sending the offer failed, in words for the farmer. */
export const describeCreateBarterError = (err) => {
  if (!err?.status) return CONNECTION_PROBLEM;
  const said = String(err.message || "");
  if (/offered listing/i.test(said)) return "The listing you're offering isn't available any more. Choose another one.";
  if (err.status === 404 || /no longer available/i.test(said)) return TARGET_GONE;
  if (/own listing/i.test(said) && err.status === 400) return "You can't barter for your own listing.";
  if (err.status === 403) return "You can only offer your own listings.";
  if (err.status === 409) return "You already have an open offer for this listing.";
  if (err.status === 429) return "Too many tries in a short time. Wait a few minutes and try again.";
  return "We couldn't send your offer. Please try again.";
};
