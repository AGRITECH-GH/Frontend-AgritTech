import { formatUnit } from "@/lib/marketplaceListings";
import { validateImageFiles } from "@/lib/utils";

/** The most photos a product can have. */
export const MAX_PRODUCT_PHOTOS = 5;

const toText = (value) => (value === undefined || value === null || value === 0 ? "" : String(value));

/**
 * The editor's starting values, from the product being edited. Numbers are
 * kept as typed text so a field can be cleared; they become numbers on save.
 * An empty minimum order means there is none.
 */
export const toEditorValues = (product) => ({
  title: product.title || "",
  description: product.description || "",
  pricePerUnit: toText(product.pricePerUnit),
  quantityAvailable: product.quantityAvailable === undefined ? "" : String(product.quantityAvailable ?? ""),
  minimumOrderQty: toText(product.minimumOrderQty),
  negotiable: Boolean(product.negotiable),
  unit: product.unit || "KG",
  status: product.status || "active",
});

/** A field's new value: checkboxes as booleans, everything else as typed. */
export const readFieldValue = ({ type, value, checked }) => (type === "checkbox" ? checked : value);

const toNumber = (text) => (String(text).trim() === "" ? NaN : Number(text));

export const PRODUCT_FIELD_ORDER = ["title", "description", "pricePerUnit", "quantityAvailable", "minimumOrderQty"];

/**
 * What stops the edit being saved, by field: {} when nothing does.
 * `original` is the product as it was, for what can't be undone yet.
 */
export const validateProductEdit = (values, original = {}) => {
  const errors = {};
  if (!values.title.trim()) errors.title = "Enter the product's name.";

  if (original.description && !values.description.trim()) {
    errors.description = "A description can't be removed yet. Change it instead.";
  }

  const price = toNumber(values.pricePerUnit);
  if (!(price > 0)) errors.pricePerUnit = "Enter a price above 0.";

  const stock = toNumber(values.quantityAvailable);
  if (Number.isNaN(stock)) errors.quantityAvailable = "Enter how much you have in stock.";
  else if (stock < 0) errors.quantityAvailable = "Stock can't be below 0.";
  else if (stock === 0) {
    errors.quantityAvailable =
      "Marking a product sold out isn't possible yet. Switch off Published to hide it from buyers instead.";
  }

  if (String(values.minimumOrderQty).trim() !== "") {
    const minimum = toNumber(values.minimumOrderQty);
    if (!(minimum > 0)) errors.minimumOrderQty = "Enter a minimum above 0, or leave it empty.";
    else if (stock > 0 && minimum > stock) {
      errors.minimumOrderQty = "The minimum order can't be more than you have in stock.";
    }
  }

  return errors;
};

/** The first field with a problem, in the order the form shows them. */
export const firstInvalidField = (errors) => PRODUCT_FIELD_ORDER.find((name) => errors[name]) || null;

/**
 * What to send to the server. The minimum order goes only when it's set:
 * the server refuses 0, and an empty field means there is none.
 */
export const toProductUpdate = (values) => ({
  title: values.title.trim(),
  description: values.description.trim(),
  pricePerUnit: Number(values.pricePerUnit),
  quantityAvailable: Number(values.quantityAvailable),
  ...(String(values.minimumOrderQty).trim() !== "" && { minimumOrderQty: Number(values.minimumOrderQty) }),
  negotiable: values.negotiable,
  unit: values.unit,
  status: values.status,
});

/** How many more photos the product can take. */
export const photosLeft = (existingCount, chosenCount = 0) =>
  Math.max(0, MAX_PRODUCT_PHOTOS - existingCount - chosenCount);

/** Checks newly chosen photos against what the product already has: { files } or { error }. */
export const checkChosenImages = (files, existingCount = 0) => {
  const left = photosLeft(existingCount);
  const { isValid, error } = validateImageFiles(files, {
    existingCount,
    maxFiles: MAX_PRODUCT_PHOTOS,
    maxFilesError:
      left === 1 ? "You can add 1 more photo." : `You can add ${left} more photos.`,
  });
  return isValid ? { files } : { error };
};

/** The hint under the photo picker. */
export const describePhotoAllowance = (existingCount, chosenCount) => {
  const left = photosLeft(existingCount, chosenCount);
  const rules = "JPG, PNG or WEBP, up to 5 MB each.";
  if (left === 0) return `${rules} That's the most this product can have.`;
  return `${rules} You can add ${left} more.`;
};

/**
 * Why the photos failed, after the details saved. The server's own reason
 * is shown when it refused the photos; anything else is a generic retry.
 */
export const describeUploadError = (err) => {
  const refused = err?.status >= 400 && err?.status < 500 && err?.message;
  const reason = refused ? err.message : "Check your connection and try again.";
  return `Your changes were saved, but the photos didn't upload. ${reason}`;
};

export const describeSaveError = (err) =>
  err?.message || "We couldn't save your changes. Check your connection and try again.";

/** "crate", "kg": how a unit reads after "per". */
export const unitLabel = (unit) => formatUnit(unit) || String(unit).toLowerCase();

/** "crates", "kg": how a unit reads after an amount. */
export const pluralUnitLabel = (unit) => {
  const label = unitLabel(unit);
  return label === "kg" || label.endsWith("s") ? label : `${label}s`;
};
