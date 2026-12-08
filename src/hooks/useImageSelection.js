import { useEffect, useMemo, useState } from "react";
import { validateImageFiles } from "@/lib/utils";

export const MAX_LISTING_IMAGES = 5;

const IMAGE_RULE_MESSAGES = {
  allowedTypesError: "Only JPG, PNG, or WEBP images are allowed",
  maxFilesError: `Maximum ${MAX_LISTING_IMAGES} images allowed`,
  maxSizeError: "Images must be 5MB or smaller each",
};

/**
 * Photos chosen for a new listing, with preview URLs (revoked when they
 * change) and the error for the last rejected batch.
 */
export const useImageSelection = () => {
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");

  const previewUrls = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);
  useEffect(() => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)), [previewUrls]);

  const addImages = (files) => {
    const { isValid, error: validationError } = validateImageFiles(files, {
      existingCount: images.length,
      maxFiles: MAX_LISTING_IMAGES,
      ...IMAGE_RULE_MESSAGES,
    });
    if (!isValid) {
      setError(validationError);
      return;
    }
    setError("");
    if (files.length > 0) setImages((prev) => [...prev, ...files]);
  };

  const removeImage = (index) => setImages((prev) => prev.filter((_, i) => i !== index));

  return {
    images,
    previewUrls,
    error,
    remaining: MAX_LISTING_IMAGES - images.length,
    addImages,
    removeImage,
  };
};
