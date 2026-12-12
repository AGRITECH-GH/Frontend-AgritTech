import { useState } from "react";
import { logger } from "@/lib/logger";
import {
  UPLOAD_FAILED_MESSAGE,
  checkChosenImages,
  readFieldValue,
  toEditorValues,
  validateProductEdit,
} from "@/lib/productEditor";

/**
 * The product editor's state: the values being edited, images chosen to
 * add, and saving them (details first, then images).
 */
export function useProductEditor({ product, onSave, onUploadImages, onClose }) {
  const [values, setValues] = useState(() => toEditorValues(product));
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const changeField = (event) => {
    const { name } = event.target;
    setValues((prev) => ({ ...prev, [name]: readFieldValue(event.target) }));
    setError("");
  };

  const togglePublished = () => {
    setValues((prev) => ({ ...prev, status: prev.status === "active" ? "draft" : "active" }));
  };

  const chooseImages = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const checked = checkChosenImages(files);
    if (checked.error) {
      setUploadError(checked.error);
      return;
    }
    setImages(checked.files);
    setUploadError("");
  };

  const removeImage = (index) => setImages((prev) => prev.filter((_, i) => i !== index));

  const uploadImages = async () => {
    setIsUploading(true);
    try {
      await onUploadImages(images);
      return true;
    } catch (err) {
      logger.error("Image upload failed, but product was updated:", err);
      setUploadError(err.message || UPLOAD_FAILED_MESSAGE);
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const problem = validateProductEdit(values);
    if (problem) {
      setError(problem);
      return;
    }

    try {
      await onSave(values);
    } catch (err) {
      setError(err.message || "Failed to save product. Please try again.");
      return;
    }

    if (images.length > 0 && !(await uploadImages())) return;
    onClose();
  };

  return {
    values,
    isPublished: values.status === "active",
    images,
    error,
    uploadError,
    isUploading,
    changeField,
    togglePublished,
    chooseImages,
    removeImage,
    submit,
  };
}
