/**
 * Marketplace browsing: the filters a buyer applies, the request they turn
 * into, the API's paging, sorting and the page's structured data.
 */
import { formatListingPrice, getAvailableStock, getListingId, getListingTitle, isInStock } from "@/lib/listingDetails";

export const MARKETPLACE_PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const DEFAULT_SORT = "newest";
const SORT_VALUES = new Set(SORT_OPTIONS.map(({ value }) => value));

/**
 * The server always pages newest first, so a price sort can only reorder
 * the page in view. With more than one page the options say so.
 */
export const getSortOptions = (totalPages) =>
  totalPages > 1
    ? SORT_OPTIONS.map((option) =>
        option.value === DEFAULT_SORT ? option : { ...option, label: `${option.label} (this page)` },
      )
    : SORT_OPTIONS;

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

const readPrice = (value) => {
  const text = String(value || "").trim();
  const amount = parseFloat(text);
  return text && Number.isFinite(amount) && amount >= 0 ? text : "";
};

const readPage = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

/**
 * Everything the marketplace shows, read from its address: search, filters,
 * page and sort. Values that make no sense fall back to the defaults.
 */
export const readMarketplaceParams = (search) => {
  const params = new URLSearchParams(search);
  const sort = params.get("sort");
  return {
    search: (params.get("search") || "").trim(),
    filters: {
      category: params.get("category") || "",
      region: params.get("region") || "",
      minPrice: readPrice(params.get("minPrice")),
      maxPrice: readPrice(params.get("maxPrice")),
    },
    page: readPage(params.get("page")),
    sort: SORT_VALUES.has(sort) ? sort : DEFAULT_SORT,
  };
};

/** The address for a marketplace view, leaving defaults out: "?search=okra&page=2" or "". */
export const toMarketplaceSearch = ({ search = "", filters = EMPTY_FILTERS, page = 1, sort = DEFAULT_SORT }) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  for (const key of Object.keys(EMPTY_FILTERS)) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (page > 1) params.set("page", String(page));
  if (sort !== DEFAULT_SORT) params.set("sort", sort);
  const query = params.toString();
  return query ? `?${query}` : "";
};

/** How many filters (not counting search) narrow the results. */
export const countActiveFilters = (filters) => Object.values(filters).filter(Boolean).length;

const UNIT_LABELS = {
  KG: "kg",
  BAG: "bag",
  CRATE: "crate",
  PIECE: "piece",
  LITRE: "litre",
  BUNDLE: "bundle",
};

/** "kg", "crate"…; "" when the listing has no unit. */
export const formatUnit = (unit) => {
  if (!unit) return "";
  return UNIT_LABELS[String(unit).toUpperCase()] || String(unit).toLowerCase();
};

/** "bunches", "boxes", "crates". */
const pluralise = (word) => (/(s|sh|ch|x|z)$/.test(word) ? `${word}es` : `${word}s`);

/** "20 crates", "1 crate", "5 kg"; just the number when the unit isn't known. */
export const describeAmount = (quantity, unit) => {
  const label = formatUnit(unit);
  if (!label) return String(quantity);
  if (Number(quantity) === 1 || label === "kg") return `${quantity} ${label}`;
  return `${quantity} ${pluralise(label)}`;
};

/** "GH₵12.50 / kg", or just the price when there is no unit. */
export const describeListingPrice = (listing) => {
  const unit = formatUnit(listing?.unit);
  const price = formatListingPrice(getSortablePrice(listing));
  return unit ? `${price} / ${unit}` : price;
};

/** "Min. order 5 kg"; empty when any amount can be ordered. */
export const describeMinimumOrder = (listing) => {
  const min = Number(listing?.minimumOrderQty);
  if (!Number.isFinite(min) || min <= 1) return "";
  const unit = formatUnit(listing?.unit);
  return `Min. order ${min}${unit ? ` ${unit}` : ""}`;
};

/** Stock is known and has run out. Listings stay active when stock hits 0. */
export const isSoldOut = (listing) => {
  const stock = getAvailableStock(listing);
  return stock !== undefined && stock !== null && stock !== "" && !isInStock(listing);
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
  description: "Browse agricultural products from farmers and sellers across Ghana.",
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
