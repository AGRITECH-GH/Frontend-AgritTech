// Mapping between API listings and inventory table rows, and the rules for
// a product's stock status. Status values: active, low, outofstock, draft.

import { getListingImageGalleryUrls, getPrimaryListingImageUrl } from "@/lib/listingImages";

export const PRODUCT_UNITS = ["KG", "BAG", "CRATE", "PIECE", "LITRE", "BUNDLE"];

// Stock below this share of the listed quantity counts as low.
const LOW_STOCK_RATIO = 0.2;
const PLACEHOLDER_IMAGE = "📦";
const SKU_LENGTH = 8;

export const deriveStockStatus = (stockLevel, maxStock) => {
  if (!Number.isFinite(stockLevel) || stockLevel <= 0) return "outofstock";
  if (Number.isFinite(maxStock) && maxStock > 0 && stockLevel < maxStock * LOW_STOCK_RATIO) {
    return "low";
  }
  return "active";
};

// The listing's own status wins over stock: PAUSED listings are drafts.
const statusFromListingStatus = (listingStatus, stockLevel, maxStock) => {
  const rawStatus = String(listingStatus || "").toUpperCase();
  if (rawStatus === "PAUSED") return "draft";
  if (rawStatus === "SOLD") return "outofstock";
  return deriveStockStatus(stockLevel, maxStock);
};

const deriveInventoryStatus = (listing) => {
  if (!listing) return "active";
  return statusFromListingStatus(
    listing.status,
    Number.parseFloat(listing.quantityAvailable ?? 0),
    Number.parseFloat(listing.quantity ?? 0),
  );
};

export const toInventoryProduct = (listing) => ({
  id: listing.id,
  name: listing.title,
  sku: listing.id.slice(0, SKU_LENGTH),
  image: PLACEHOLDER_IMAGE,
  imageUrl: getPrimaryListingImageUrl(listing),
  category: listing.category?.name || "General",
  stockLevel: parseFloat(listing.quantityAvailable) || 0,
  maxStock: parseFloat(listing.quantity) || 0,
  minimumOrderQty: parseFloat(listing.minimumOrderQty) || 0,
  negotiable: Boolean(listing.negotiable),
  price: parseFloat(listing.pricePerUnit) || 0,
  unit: listing.unit || "KG",
  status: deriveInventoryStatus(listing),
});

export const applyProductUpdate = (product, update) => {
  const updated = {
    ...product,
    ...(update.title !== undefined && { name: update.title }),
    ...(update.pricePerUnit !== undefined && { price: update.pricePerUnit }),
    ...(update.quantityAvailable !== undefined && { stockLevel: update.quantityAvailable }),
    ...(update.minimumOrderQty !== undefined && { minimumOrderQty: update.minimumOrderQty }),
    ...(update.negotiable !== undefined && { negotiable: Boolean(update.negotiable) }),
    ...(update.unit !== undefined && { unit: update.unit }),
  };
  const status =
    update.status === undefined && product.status === "draft"
      ? "draft"
      : statusFromListingStatus(update.status, updated.stockLevel, updated.maxStock);
  return { ...updated, status };
};

export const getStockPercent = (product) =>
  (product.stockLevel / Math.max(1, product.maxStock)) * 100;

// ── Edit form ──────────────────────────────────────────────────────────────

export const extractListing = (response) => {
  if (!response || typeof response !== "object") return null;
  return response.listing || response.data?.listing || response.data || response;
};

// PAUSED is the API's only unpublished state; drafts and paused listings are
// the same thing. DRAFT is the table row's own status, used as a fallback.
const UNPUBLISHED_STATUSES = ["PAUSED", "INACTIVE", "DRAFT"];

/** Form values for the edit modal, from the API listing or else the table row. */
export const toEditableProduct = (listing, fallback = {}) => {
  const safeListing = listing || {};
  const statusValue = String(safeListing.status || fallback.status || "ACTIVE").toUpperCase();

  return {
    id: safeListing.id || safeListing._id || fallback.id,
    title: safeListing.title || safeListing.name || fallback.name || "",
    description: safeListing.description || fallback.description || "",
    category: safeListing.category?.name || safeListing.categoryName || fallback.category || "",
    pricePerUnit: Number(safeListing.pricePerUnit ?? safeListing.price ?? fallback.price ?? 0),
    quantityAvailable: Number(
      safeListing.quantityAvailable ?? safeListing.quantity ?? fallback.stockLevel ?? 0,
    ),
    minimumOrderQty: Number(
      safeListing.minimumOrderQty ??
        safeListing.minOrder ??
        safeListing.min_order ??
        fallback.minimumOrderQty ??
        0,
    ),
    negotiable: Boolean(safeListing.negotiable ?? fallback.negotiable ?? false),
    unit: safeListing.unit || fallback.unit || "KG",
    imageUrls: listing ? getListingImageGalleryUrls(listing) : [fallback.imageUrl].filter(Boolean),
    status: UNPUBLISHED_STATUSES.includes(statusValue) ? "draft" : "active",
  };
};

/** The API update for the edit modal's form values. */
export const toListingUpdate = (formValues) => ({
  ...formValues,
  ...(formValues.status && {
    status: formValues.status === "draft" ? "PAUSED" : "ACTIVE",
  }),
});

const THOUSAND = 1000;

/** Cedis, shortened to thousands from ₵1,000 up: ₵450.00, ₵12.5k. */
export const formatCompactCedis = (value) => {
  const amount = Number(value) || 0;
  return amount >= THOUSAND ? `₵${(amount / THOUSAND).toFixed(1)}k` : `₵${amount.toFixed(2)}`;
};
