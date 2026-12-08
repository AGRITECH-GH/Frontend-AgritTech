/**
 * The admin listings page: the filters it sends, and the listings and
 * pagination it reads back from the listings endpoint. The endpoint only
 * returns active listings (see BACKEND_CHANGES.md).
 */
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { toNumber } from "@/lib/dashboardUtils";
import { formatListingPrice } from "@/lib/listingDetails";
import { describePriceRangeProblem, formatUnit } from "@/lib/marketplaceListings";

export const DEFAULT_PAGE_SIZE = 20;

export const PAGE_SIZES = [10, 20, 50];

const LISTING_TYPE_LABELS = {
  SELL: "For sale",
  BARTER: "Barter only",
  BOTH: "Sale or barter",
};

export const LISTING_TYPE_OPTIONS = Object.entries(LISTING_TYPE_LABELS).map(([value, label]) => ({ value, label }));

/** "For sale", "Barter only", "Sale or barter"; unknown types as sent. */
export const describeListingType = (type) => LISTING_TYPE_LABELS[String(type || "").toUpperCase()] || String(type || "");

export const EMPTY_LISTING_FILTERS = {
  search: "",
  category: "",
  listingType: "",
  location: "",
  minPrice: "",
  maxPrice: "",
};

/** Whether any filter narrows the list. */
export const hasActiveFilters = (filters) => Object.values(filters).some((value) => String(value).trim() !== "");

/** Why the price range can't be used, or "" when it can. */
export const describePriceProblem = (filters) => describePriceRangeProblem(filters);

/**
 * The query the listings endpoint takes. Empty filters are left out, and so
 * is a price range that doesn't make sense, until it is corrected.
 */
export const toListingsQuery = (filters, page, limit) => {
  const priceOk = !describePriceProblem(filters);
  const price = (value) => (priceOk && value.trim() !== "" ? Number(value) : undefined);
  return {
    search: filters.search.trim() || undefined,
    category: filters.category || undefined,
    listingType: filters.listingType || undefined,
    location: filters.location.trim() || undefined,
    minPrice: price(filters.minPrice),
    maxPrice: price(filters.maxPrice),
    page,
    limit,
  };
};

const getListedBy = (listing) => {
  const seller = listing?.seller || listing?.owner || listing?.user;
  const name =
    seller?.fullName ||
    seller?.name ||
    listing?.sellerName ||
    listing?.ownerName ||
    "Unknown Seller";
  // The listings endpoint doesn't send it yet; shown once it does.
  const email = seller?.email || listing?.sellerEmail || listing?.ownerEmail || "";
  return { name, email };
};

const getListedById = (listing) =>
  listing.seller?.id ||
  listing.owner?.id ||
  listing.user?.id ||
  listing.sellerId ||
  listing.ownerId ||
  null;

export const normalizeAdminListings = (listings) =>
  (Array.isArray(listings) ? listings : []).map((listing, index) => {
    const id = listing.id || listing._id || "";
    return {
      id: id || `listing-${index}`,
      path: id ? `/marketplace/${encodeURIComponent(id)}` : "",
      title: listing.title || listing.name || "Untitled Listing",
      category: listing.category?.name || listing.categoryName || listing.category || "General",
      listingType: listing.listingType || "SELL",
      location: listing.location || "Unknown",
      pricePerUnit: toNumber(listing.pricePerUnit),
      quantityAvailable: listing.quantityAvailable ?? listing.quantity ?? listing.stockLevel ?? 0,
      unit: listing.unit || "KG",
      imageUrl: getPrimaryListingImageUrl(listing) || null,
      listedBy: getListedBy(listing),
      listedById: getListedById(listing),
    };
  });

export const emptyPagination = (page = 1, limit = DEFAULT_PAGE_SIZE) => ({
  total: 0,
  page,
  limit,
  totalPages: 1,
});

/** The server's pagination, filled in from what was asked for where it is missing. */
export const getListingsPagination = (response, fallbackPage, fallbackLimit, totalItems) => {
  const pagination = response?.pagination || response?.data?.pagination || {};
  const page = toNumber(pagination.page) || fallbackPage;
  const limit = toNumber(pagination.limit) || fallbackLimit;
  const total = toNumber(pagination.total) || totalItems;
  const totalPages = toNumber(pagination.totalPages) || Math.max(1, Math.ceil(total / limit));
  return { total, page, limit, totalPages };
};

/** The users page, searched for the listing's seller. */
export const getSellerUsersPath = (listing) =>
  `/admin/users?q=${encodeURIComponent(listing.listedBy.name)}${
    listing.listedById ? `&sellerId=${encodeURIComponent(listing.listedById)}` : ""
  }`;

/** "GH₵12.50 / kg" */
export const describeAdminListingPrice = (listing) => `${formatListingPrice(listing.pricePerUnit)} / ${formatUnit(listing.unit)}`;

/** "40 kg", "1 crate", "3 crates" */
export const describeAvailable = (listing) => {
  const unit = formatUnit(listing.unit);
  const plural = Number(listing.quantityAvailable) !== 1 && unit !== "kg";
  return `${listing.quantityAvailable} ${unit}${plural ? "s" : ""}`;
};

/** "1 active listing", "45 active listings" */
export const describeListingCount = (total) => `${total} active listing${total === 1 ? "" : "s"}`;

/** A load failure the admin can act on; the server's own wording isn't shown. */
export const describeListingsLoadError = (err) =>
  err?.status
    ? "We couldn't load the listings. Please try again."
    : "We couldn't reach FarmBridge. Check your connection and try again.";
