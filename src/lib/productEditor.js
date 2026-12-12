import { validateImageFiles } from "@/lib/utils";

export const MAX_EDITOR_IMAGES = 5;

/** The editor's starting values, from the product being edited. */
export const toEditorValues = (product) => ({
  title: product.title || "",
  description: product.description || "",
  category: product.category || "",
  pricePerUnit: product.pricePerUnit || 0,
  quantityAvailable: product.quantityAvailable || 0,
  minimumOrderQty: product.minimumOrderQty || 0,
  negotiable: Boolean(product.negotiable),
  unit: product.unit || "KG",
  status: product.status || "active",
});

/** A field's new value: checkboxes as booleans, number inputs as numbers (empty is 0). */
export const readFieldValue = ({ type, value, checked }) => {
  if (type === "checkbox") return checked;
  if (type === "number") return value === "" ? 0 : parseFloat(value);
  return value;
};

/** The first problem that stops the edit being saved, or "" when there is none. */
export const validateProductEdit = (values) => {
  if (!values.title.trim()) return "Product name is required.";
  if (values.pricePerUnit <= 0) return "Price must be greater than 0.";
  if (values.quantityAvailable < 0) return "Quantity cannot be negative.";
  return "";
};

/** Checks newly chosen images: { files } when they can be used, else { error }. */
export const checkChosenImages = (files) => {
  const { isValid, error } = validateImageFiles(files, {
    maxFiles: MAX_EDITOR_IMAGES,
    maxFilesError: `Maximum ${MAX_EDITOR_IMAGES} images allowed.`,
  });
  return isValid ? { files } : { error };
};

export const UPLOAD_FAILED_MESSAGE =
  "Product saved, but images failed to upload. You can retry from the inventory page.";
