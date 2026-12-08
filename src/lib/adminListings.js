/**
 * The admin listings page: the filters it sends, and the listings and
 * pagination it reads back from the listings endpoint.
 */
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { toNumber } from "@/lib/dashboardUtils";

export const DEFAULT_PAGE_SIZE = 20;

export const PAGE_SIZES = [10, 20, 50];

export const LISTING_TYPES = ["SELL", "BARTER", "BOTH"];

export const EMPTY_LISTING_FILTERS = {
  search: "",
  category: "",
  listingType: "",
  location: "",
  minPrice: "",
  maxPrice: "",
};

/** The query the listings endpoint takes; empty filters are left out. */
export const toListingsQuery = (filters, page, limit) => ({
  search: filters.search.trim() || undefined,
  category: filters.category.trim() || undefined,
  listingType: filters.listingType || undefined,
  location: filters.location.trim() || undefined,
  minPrice: filters.minPrice !== "" ? Number(filters.minPrice) : undefined,
  maxPrice: filters.maxPrice !== "" ? Number(filters.maxPrice) : undefined,
  page,
  limit,
});

const getListedBy = (listing) => {
  const seller = listing?.seller || listing?.owner || listing?.user;
  const name =
    seller?.fullName ||
    seller?.name ||
    listing?.sellerName ||
    listing?.ownerName ||
    "Unknown Seller";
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
  (Array.isArray(listings) ? listings : []).map((listing, index) => ({
    id: listing.id || listing._id || `listing-${index}`,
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
  }));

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
