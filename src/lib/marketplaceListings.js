/**
 * Marketplace browsing: the filters a buyer applies, the request they turn
 * into, the API's paging, sorting and the page's structured data.
 */
import { getListingId, getListingTitle } from "@/lib/listingDetails";

export const MARKETPLACE_PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export const EMPTY_FILTERS = { category: "", region: "", minPrice: "", maxPrice: "" };

/** The listing's price as a number; 0 when it is missing or unreadable. */
export const getSortablePrice = (listing) => {
  const amount = Number(listing?.pricePerUnit ?? listing?.price ?? listing?.amount ?? 0);
  return Number.isFinite(amount) ? amount : 0;
};

const getCreatedTime = (listing) => new Date(listing?.createdAt || listing?.created_at || 0).getTime();

export const sortListings = (listings, sortBy) => {
  const copy = [...listings];
  if (sortBy === "price-asc") copy.sort((a, b) => getSortablePrice(a) - getSortablePrice(b));
  else if (sortBy === "price-desc") copy.sort((a, b) => getSortablePrice(b) - getSortablePrice(a));
  else copy.sort((a, b) => getCreatedTime(b) - getCreatedTime(a));
  return copy;
};

/** Why the price range can't be used, or "" when it can. */
export const describePriceRangeProblem = ({ minPrice, maxPrice }) => {
  const min = minPrice.trim();
  const max = maxPrice.trim();
  const minNum = min ? parseFloat(min) : null;
  const maxNum = max ? parseFloat(max) : null;

  if ((min && Number.isNaN(minNum)) || (max && Number.isNaN(maxNum))) {
    return "Please enter valid price values";
  }
  if ((minNum !== null && minNum < 0) || (maxNum !== null && maxNum < 0)) {
    return "Price values cannot be negative";
  }
  if (minNum !== null && maxNum !== null && minNum > maxNum) {
    return "Minimum price cannot be greater than maximum price";
  }
  return "";
};

export const trimFilters = (filters) => ({
  ...filters,
  minPrice: filters.minPrice.trim(),
  maxPrice: filters.maxPrice.trim(),
});

export const toListingsQuery = ({ search, filters, page }) => ({
  search: search || undefined,
  category: filters.category || undefined,
  location: filters.region || undefined,
  minPrice: filters.minPrice || undefined,
  maxPrice: filters.maxPrice || undefined,
  page,
  limit: MARKETPLACE_PAGE_SIZE,
});

/** The API's paging, filled in from the request when it leaves parts out. */
export const readListingsPage = (response, page) => {
  const listings = Array.isArray(response?.listings) ? response.listings : [];
  const raw = response?.pagination || response?.data?.pagination || {};
  const limit = Number(raw.limit) || MARKETPLACE_PAGE_SIZE;
  const total = Number(raw.total) || listings.length;
  return {
    listings,
    pagination: {
      page: Number(raw.page) || page,
      limit,
      total,
      totalPages: Number(raw.totalPages) || Math.max(1, Math.ceil(total / Math.max(1, limit))),
    },
  };
};

export const emptyListingsPage = (page) => ({
  listings: [],
  pagination: { page, limit: MARKETPLACE_PAGE_SIZE, total: 0, totalPages: 1 },
});

export const toMarketplaceJsonLd = (listings, origin) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "FarmBridge Marketplace",
  description: "Browse agricultural products from trusted sellers and farmers across Ghana.",
  ...(origin ? { url: `${origin}/marketplace` } : {}),
  mainEntity: {
    "@type": "ItemList",
    itemListElement: listings.slice(0, MARKETPLACE_PAGE_SIZE).map((item, index) => {
      const id = getListingId(item);
      return {
        "@type": "ListItem",
        position: index + 1,
        url: id && origin ? `${origin}/marketplace/${id}` : undefined,
        name: getListingTitle(item, item?.productName || "Untitled listing"),
      };
    }),
  },
});
