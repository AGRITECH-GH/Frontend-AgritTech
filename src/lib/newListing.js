// The Add Product form: its empty state, validation rules and the API
// payload it becomes.

import { PRODUCT_UNITS } from "@/lib/inventoryProducts";

const DEFAULT_UNIT = "KG";
const LISTING_TYPE_SELL = "SELL";

export const EMPTY_PRODUCT_FORM = {
  productName: "",
  category: "",
  pricePerUnit: "",
  quantity: "",
  minimumOrderQty: "",
  harvestDate: "",
  negotiable: false,
  unit: DEFAULT_UNIT,
  storageLocation: "",
  description: "",
};

const isPositiveNumber = (value) => Boolean(value) && parseFloat(value) > 0;

/**
 * Field errors for the form, keyed by field name; empty when valid.
 * A draft needs only a name and a category.
 */
export const validateProductForm = (form, { isDraft = false } = {}) => {
  const errors = {};
  if (!form.productName.trim()) errors.productName = "Product name is required";
  if (!form.category) errors.category = "Category is required";
  if (isDraft) return errors;

  if (!isPositiveNumber(form.pricePerUnit)) errors.pricePerUnit = "Price must be greater than 0";
  if (!isPositiveNumber(form.quantity)) errors.quantity = "Quantity must be greater than 0";
  if (!form.unit) errors.unit = "Unit is required";
  if (!form.storageLocation.trim()) errors.storageLocation = "Storage location is required";
  return errors;
};

const optionalNumber = (value) => (value ? parseFloat(value) : undefined);

/** The create-listing request body for the form. */
export const toNewListingPayload = (form) => {
  const quantity = optionalNumber(form.quantity);
  return {
    title: form.productName.trim(),
    description: (form.description || form.productName).trim(),
    pricePerUnit: optionalNumber(form.pricePerUnit),
    quantity,
    quantityAvailable: quantity,
    unit: PRODUCT_UNITS.includes(form.unit) ? form.unit : DEFAULT_UNIT,
    location: form.storageLocation.trim(),
    listingType: LISTING_TYPE_SELL,
    categoryId: form.category,
    harvestDate: form.harvestDate || undefined,
    minimumOrderQty: optionalNumber(form.minimumOrderQty),
    negotiable: Boolean(form.negotiable),
  };
};

const FORBIDDEN = 403;

/** What to tell the farmer when creating the listing fails. */
export const describeCreateListingError = (error) =>
  error?.status === FORBIDDEN
    ? "You do not have permission to create listings. Please log in with a FARMER account."
    : error?.message || "Failed to create listing. Please try again.";
