/** A user's public profile: reading what the server sends, and formatting it. */

export const PROFILE_REVIEWS_SHOWN = 5;
const LOAD_FAILED = "Failed to load public profile.";

/** "GH₵1,200.00"; GH₵0.00 when it isn't a number. */
export const formatProfilePrice = (amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "GH₵0.00";
  return `GH₵${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/** "04 Mar 2025"; "-" when the date can't be read. */
export const formatProfileDate = (dateString) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GH", { year: "numeric", month: "short", day: "2-digit" });
};

/**
 * The page's data from the two requests' settled results. The profile is
 * needed; reviews that fail to load just show as none.
 */
export const readPublicProfile = (profileResult, reviewsResult) => {
  if (profileResult.status === "rejected") {
    return { error: profileResult.reason?.message || LOAD_FAILED };
  }
  const response = profileResult.value;
  const reviews = reviewsResult.status === "fulfilled" ? reviewsResult.value?.reviews : null;
  return {
    error: "",
    profile: response?.profile || null,
    stats: response?.stats || null,
    portfolio: Array.isArray(response?.portfolio) ? response.portfolio : [],
    reviews: Array.isArray(reviews) ? reviews : [],
  };
};

export const describeProfileLoadError = (err) => err?.message || LOAD_FAILED;
