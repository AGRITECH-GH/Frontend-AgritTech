import { useState } from "react";
import { logger } from "@/lib/logger";
import {
  checkChosenImages,
  describeSaveError,
  describeUploadError,
  firstInvalidField,
  readFieldValue,
  toEditorValues,
  toProductUpdate,
  validateProductEdit,
} from "@/lib/productEditor";

/**
 * The product editor's state: the values being edited, photos chosen to
 * add, and saving them, details first and then photos. If the photos fail
 * after the details saved, trying again only uploads the photos.
 */
export function useProductEditor({ product, onSave, onUploadImages, onClose, onInvalid }) {
  const [values, setValues] = useState(() => toEditorValues(product));
  const [images, setImages] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [stage, setStage] = useState(null); // null | "saving" | "uploading"
  const [detailsSaved, setDetailsSaved] = useState(false);
  const existingPhotos = product.imageUrls || [];

  const changeField = (event) => {
    const { name } = event.target;
    setValues((prev) => ({ ...prev, [name]: readFieldValue(event.target) }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  };

  const togglePublished = () => {
    setValues((prev) => ({ ...prev, status: prev.status === "active" ? "draft" : "active" }));
  };

  const chooseImages = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;
    const checked = checkChosenImages([...images, ...files], existingPhotos.length);
    if (checked.error) {
      setPhotoError(checked.error);
      return;
    }
    setImages(checked.files);
    setPhotoError("");
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPhotoError("");
  };

  const saveDetails = async () => {
    const problems = validateProductEdit(values, product);
    const first = firstInvalidField(problems);
    if (first) {
      setFieldErrors(problems);
      onInvalid?.(first);
      return false;
    }
    setStage("saving");
    try {
      await onSave(toProductUpdate(values));
      setDetailsSaved(true);
      return true;
    } catch (err) {
      logger.error("Saving the product failed:", err);
      setError(describeSaveError(err));
      return false;
    } finally {
      setStage(null);
    }
  };

  const uploadImages = async () => {
    setStage("uploading");
    try {
      await onUploadImages(images);
      return true;
    } catch (err) {
      logger.error("Image upload failed, but product was updated:", err);
      setError(describeUploadError(err));
      return false;
    } finally {
      setStage(null);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!detailsSaved && !(await saveDetails())) return;
    if (images.length > 0 && !(await uploadImages())) return;
    onClose();
  };

  return {
    values,
    isPublished: values.status === "active",
    existingPhotos,
    images,
    fieldErrors,
    error,
    photoError,
    stage,
    busy: stage !== null,
    detailsSaved,
    changeField,
    togglePublished,
    chooseImages,
    removeImage,
    submit,
  };
}
