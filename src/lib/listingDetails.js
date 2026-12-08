/**
 * Helpers for the public listing details page: reading the listing from
 * the API, display values, specifications and structured data.
 */
import { getPrimaryListingImageUrl } from "@/lib/listingImages";

export const SIMILAR_FETCH_LIMIT = 8;
export const SIMILAR_SHOWN = 4;

export const extractListing = (response) => {
  if (!response || typeof response !== "object") return null;
  return response.listing || response.data?.listing || response.data || response;
};

export const getListingId = (item) => String(item?.id || item?._id || "").trim();

export const formatListingPrice = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "GH₵0.00";
  return `GH₵${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatListingDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const categoryName = (category) => {
  if (!category) return "";
  if (typeof category === "string") return category;
  if (typeof category === "object" && category.name) return category.name;
  return "";
};

export const getListingCategoryName = (listing) =>
  categoryName(listing?.category) || categoryName(listing?.categoryName);

export const getListingCategoryId = (listing) => {
  const category = listing?.category || listing?.categoryName || {};
  return (
    (typeof category === "object" && category?.id) ||
    (typeof category === "string" && category) ||
    listing?.categoryId ||
    ""
  );
};

export const getListingPrice = (listing) =>
  Number(listing?.pricePerUnit ?? listing?.price ?? listing?.amount ?? 0);

export const getListingTitle = (listing, fallback = "Product") =>
  listing?.title || listing?.name || fallback;

export const getListingDescription = (listing) =>
  listing?.description ||
  `View ${getListingTitle(listing)} details, pricing, and seller information on FarmBridge.`;

export const getListingLocation = (listing) => listing?.location || listing?.region || "";

export const getAvailableStock = (listing) => listing?.quantityAvailable ?? listing?.quantity;

export const getMinimumOrder = (listing) =>
  listing?.minimumOrderQty ?? listing?.minOrder ?? listing?.min_order;

/** A listing someone other than its seller may buy: published (or of unknown status). */
export const isListingPublished = (listing) =>
  !listing?.status || String(listing.status).toUpperCase() === "ACTIVE";

export const isInStock = (listing) => Number(getAvailableStock(listing)) > 0;

/**
 * The quantities a buyer may order: at least the minimum order (or 1),
 * at most the stock. `max` is Infinity when stock is unknown.
 */
export const getQuantityLimits = (listing) => {
  const minimumOrder = Number(getMinimumOrder(listing));
  const stock = Number(getAvailableStock(listing));
  return {
    min: Number.isFinite(minimumOrder) && minimumOrder > 0 ? minimumOrder : 1,
    max: Number.isFinite(stock) && stock > 0 ? stock : Infinity,
  };
};

/** Why this quantity can't be ordered, or "" when it can. */
export const describeQuantityProblem = (quantity, { min, max }, unit) => {
  const amount = parseFloat(quantity);
  const unitLabel = unit ? ` ${unit}` : "";
  if (!Number.isFinite(amount) || amount <= 0) return "Please enter a valid quantity greater than 0.";
  if (amount < min) return `The minimum order is ${min}${unitLabel}.`;
  if (amount > max) return `Only ${max}${unitLabel} available.`;
  return "";
};

/** Marketplace link filtered to this listing's category, when it has one. */
export const getCategoryBrowsePath = (listing) => {
  const categoryId = getListingCategoryId(listing);
  return categoryId
    ? `/marketplace?category=${encodeURIComponent(categoryId)}`
    : "/marketplace";
};

const hasMeaningfulValue = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
};

const withUnit = (amount, unit) => `${amount} ${unit || ""}`.trim();

/** The label/value pairs the specifications card shows, skipping unknowns. */
export const getListingSpecifications = (listing) => {
  if (!listing) return [];

  const stock = Number(getAvailableStock(listing));
  const minimumOrder = Number(getMinimumOrder(listing));
  const category = getListingCategoryName(listing);
  const listedAt = listing.createdAt || listing.created_at;

  const specs = [
    Number.isFinite(stock) && stock > 0
      ? { label: "Available Stock", value: withUnit(stock, listing.unit) }
      : null,
    Number.isFinite(minimumOrder) && minimumOrder > 0
      ? { label: "Min Order", value: withUnit(minimumOrder, listing.unit) }
      : null,
    hasMeaningfulValue(listing.harvestDate)
      ? { label: "Harvest Date", value: formatListingDate(listing.harvestDate) }
      : null,
    hasMeaningfulValue(category) ? { label: "Category", value: category } : null,
    hasMeaningfulValue(getListingLocation(listing))
      ? { label: "Location", value: getListingLocation(listing) }
      : null,
    hasMeaningfulValue(listedAt)
      ? { label: "Listed Date", value: formatListingDate(listedAt) }
      : null,
  ];

  return specs.filter((item) => item && hasMeaningfulValue(item.value));
};

/** Up to four other listings from the category list. */
export const pickSimilarListings = (response, currentId) => {
  const listings = Array.isArray(response?.listings) ? response.listings : [];
  return listings.filter((item) => (item.id || item._id) !== currentId).slice(0, SIMILAR_SHOWN);
};

/** schema.org Product data for search engines. */
export const toProductJsonLd = ({ listing, id, origin }) => {
  if (!listing) return null;

  const listingUrl = origin && id ? `${origin}/marketplace/${id}` : undefined;
  const imageUrl = getPrimaryListingImageUrl(listing);
  const price = Number(listing.pricePerUnit ?? listing.price ?? listing.amount);
  const category = getListingCategoryName(listing);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: getListingTitle(listing),
    description: getListingDescription(listing),
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(category ? { category } : {}),
    ...(listingUrl ? { url: listingUrl } : {}),
    ...(Number.isFinite(price)
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "GHS",
            price,
            availability: isInStock(listing)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };
};
