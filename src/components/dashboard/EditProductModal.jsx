import { useId, useState } from "react";
import { X, Upload, AlertCircle } from "lucide-react";
import { validateImageFiles } from "@/lib/utils";
import { PRODUCT_UNITS } from "@/lib/inventoryProducts";
import { logger } from "@/lib/logger";

const toFormData = (product) => ({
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

/** Mount only while editing; pass key={product.id} so each product gets fresh state. */
const EditProductModal = ({
  onClose,
  product,
  onSave,
  onUploadImages,
  isSaving,
}) => {
  const [formData, setFormData] = useState(() => toFormData(product));
  const fieldId = useId();
  const idFor = (name) => `${fieldId}-${name}`;
  const isPublished = formData.status === "active";

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
            ? value === ""
              ? 0
              : parseFloat(value)
            : value,
    }));
    setError("");
  };

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === "active" ? "draft" : "active",
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const { isValid, error } = validateImageFiles(files, {
      maxFiles: 5,
      maxFilesError: "Maximum 5 images allowed.",
    });
    if (!isValid) {
      setUploadError(error);
      return;
    }

    setUploadedFiles(files);
    setUploadError("");
  };

  const handleRemoveFile = (index) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Product name is required.");
      return;
    }

    if (formData.pricePerUnit <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    if (formData.quantityAvailable < 0) {
      setError("Quantity cannot be negative.");
      return;
    }

    try {
      await onSave(formData);
    } catch (err) {
      setError(err.message || "Failed to save product. Please try again.");
      return;
    }

    if (uploadedFiles.length > 0) {
      setIsUploading(true);
      try {
        await onUploadImages(uploadedFiles);
      } catch (err) {
        logger.error("Image upload failed, but product was updated:", err);
        setUploadError(
          err.message ||
            "Product saved, but images failed to upload. You can retry from the inventory page.",
        );
        setIsUploading(false);
        return;
      }
      setIsUploading(false);
    }

    onClose();
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idFor("heading")}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
      >
        {/* ── Header ── */}
        <div className="mb-6 flex items-center justify-between border-b pb-4">
          <h2 id={idFor("heading")} className="text-xl font-semibold text-gray-900">
            Edit Product
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Error Message ── */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* ── Product Name ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("title")}>
              Product Name
            </label>
            <input
              type="text"
              id={idFor("title")}
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter product name"
            />
          </div>

          {/* ── Description ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("description")}>
              Description
            </label>
            <textarea
              id={idFor("description")}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="3"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter product description"
            />
          </div>

          {/* ── Price & Quantity Row ── */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("pricePerUnit")}>
                Price Per Unit
              </label>
              <div className="mt-1 flex items-center">
                <span className="text-gray-500">₵</span>
                <input
                  type="number"
                  id={idFor("pricePerUnit")}
              name="pricePerUnit"
                  value={formData.pricePerUnit}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  className="ml-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("quantityAvailable")}>
                Quantity Available
              </label>
              <input
                type="number"
                id={idFor("quantityAvailable")}
              name="quantityAvailable"
                value={formData.quantityAvailable}
                onChange={handleInputChange}
                step="1"
                min="0"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("minimumOrderQty")}>
                Minimum Order Quantity
              </label>
              <input
                type="number"
                id={idFor("minimumOrderQty")}
              name="minimumOrderQty"
                value={formData.minimumOrderQty}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
            <div>
              <label htmlFor={idFor("negotiable")} className="block text-sm font-medium text-gray-900">
                Price Negotiable
              </label>
              <p id={idFor("negotiable-hint")} className="text-xs text-gray-600">
                Allow buyers to negotiate this listing price.
              </p>
            </div>
            <input
              type="checkbox"
              id={idFor("negotiable")}
              aria-describedby={idFor("negotiable-hint")}
              name="negotiable"
              checked={!!formData.negotiable}
              onChange={handleInputChange}
              className="h-4 w-4 rounded border-gray-300"
            />
          </div>

          {/* ── Unit Selection ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor={idFor("unit")}>
              Unit
            </label>
            <select
              id={idFor("unit")}
              name="unit"
              value={formData.unit}
              onChange={handleInputChange}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          {/* ── Status Toggle ── */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div>
              <p id={idFor("status")} className="font-medium text-gray-900">
                Published
              </p>
              <p id={idFor("status-hint")} className="text-sm text-gray-600">
                {isPublished
                  ? "Visible to buyers on the marketplace."
                  : "Saved as a draft and hidden from buyers."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPublished}
              aria-labelledby={idFor("status")}
              aria-describedby={idFor("status-hint")}
              onClick={handleStatusToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                isPublished ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  isPublished ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* ── Image Upload ── */}
          <div>
            <p className="block text-sm font-medium text-gray-700">
              Upload Images
            </p>
            <div className="mt-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 transition hover:border-primary hover:bg-gray-50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                <Upload className="h-5 w-5 text-gray-600" />
                <span className="text-sm text-gray-600">
                  Click to upload images or drag and drop
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                  disabled={isUploading}
                />
              </label>
              {uploadError && (
                <p className="mt-2 text-sm text-red-600">{uploadError}</p>
              )}
            </div>

            {/* ── File List ── */}
            {uploadedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded bg-gray-100 px-3 py-2"
                  >
                    <span className="truncate text-sm text-gray-700">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      disabled={isUploading}
                      className="text-gray-500 hover:text-red-600 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Actions ── */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving || isUploading}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary/90 disabled:opacity-50"
            >
              {isSaving || isUploading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductModal;
