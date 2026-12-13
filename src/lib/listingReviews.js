/**
 * The admin's queue of listings waiting to go live: what it shows of each,
 * and the wording around deciding.
 */
import { describeAdminListingPrice, describeAvailable, normalizeAdminListings } from "@/lib/adminListings";
import { formatShortDate } from "@/lib/farmerDashboard";

/** Fired on window after a decision, so the sidebar's count follows. */
export const REVIEWS_CHANGED_EVENT = "listing-reviews:changed";

export const REASON_MAX_LENGTH = 500;

export const REVIEWS_LOAD_ERROR = "We couldn't load the listings. Check your connection and try again.";

/** A listing as the queue shows it, everything a buyer would see included. */
export const describeReview = (listing) => {
  const [summary] = normalizeAdminListings([listing]);
  return {
    ...summary,
    updatedAt: listing.updatedAt,
    description: listing.description?.trim() || "",
    price: describeAdminListingPrice(summary),
    available: describeAvailable(summary),
    photos: (listing.images || []).map((image) => image.imageUrl).filter(Boolean),
    waitingSince: formatShortDate(listing.updatedAt) || "—",
  };
};

/** "1 listing to review", "4 listings to review", or that there are none. */
export const describeQueue = (total) =>
  total === 0 ? "No listings are waiting." : `${total} ${total === 1 ? "listing" : "listings"} to review, longest waiting first.`;

/** Why the reason can't be sent, or "" when it can. */
export const describeReasonProblem = (reason) =>
  reason.trim() ? "" : "Tell the seller what to correct.";

/** Why a decision didn't go through. A changed listing has to be looked at again. */
export const describeDecisionError = (err) =>
  err?.status && err.status < 500 && err.message ? err.message : "We couldn't save your decision. Please try again.";
