/** A user's public profile: reading what the server sends, and describing it. */
import { formatShortDate } from "@/lib/farmerDashboard";
import { isInStock, isListingPublished } from "@/lib/listingDetails";

export const PROFILE_REVIEWS_PAGE_SIZE = 5;
/** The server sends at most this many of a user's newest listings. */
export const PROFILE_LISTINGS_SENT = 12;

const ROLE_LABELS = { FARMER: "Farmer", BUYER: "Buyer", AGENT: "Field agent", ADMIN: "FarmBridge team" };

/** "Farmer", "Buyer", …; the role as given when it's unknown. */
export const describeRole = (role) => ROLE_LABELS[String(role || "").toUpperCase()] || role || "";

export const isFarmer = (profile) => String(profile?.role || "").toUpperCase() === "FARMER";

/** What the badge vouches for: farmers' documents, everyone else's email. */
export const describeVerification = (profile) =>
  isFarmer(profile) ? "ID checked by FarmBridge" : "Email verified";

/** "4 Mar 2025". */
export const formatProfileDate = (value) => formatShortDate(value);

/** Listings a visitor could buy now: published and in stock. */
export const pickListingsForSale = (portfolio) =>
  portfolio.filter((listing) => isListingPublished(listing) && isInStock(listing));

/** The rating in words: { value: "4.3", detail: "from 3 reviews" }, or null with no reviews. */
export const describeRating = (stats) => {
  const count = Number(stats?.totalReviews) || 0;
  if (count === 0) return null;
  const value = (Number(stats?.averageRating) || 0).toFixed(1);
  return { value, detail: `from ${count} ${count === 1 ? "review" : "reviews"}`, label: `Rated ${value} out of 5` };
};

/** The browser tab's title: "Ama Mensah, farmer in Ashanti | FarmBridge". */
export const describeProfileTitle = (profile) => {
  const role = describeRole(profile.role).toLowerCase();
  const where = profile.region ? ` in ${profile.region}` : "";
  return `${profile.fullName}${role ? `, ${role}${where}` : ""} | FarmBridge`;
};

/**
 * The page's state from the two requests' settled results. The profile is
 * needed; reviews that fail to load just show as none.
 */
export const readPublicProfile = (profileResult, reviewsResult) => {
  if (profileResult.status === "rejected") {
    return profileResult.reason?.status === 404 ? { notFound: true } : { failed: true };
  }
  const response = profileResult.value;
  if (!response?.profile) return { notFound: true };
  const reviews = reviewsResult.status === "fulfilled" ? reviewsResult.value : null;
  return {
    profile: response.profile,
    stats: response.stats || null,
    portfolio: Array.isArray(response.portfolio) ? response.portfolio : [],
    reviews: Array.isArray(reviews?.reviews) ? reviews.reviews : [],
    reviewPages: Number(reviews?.pagination?.totalPages) || 1,
  };
};
