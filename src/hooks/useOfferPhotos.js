import { useEffect, useRef, useState } from "react";
import { MAX_BARTER_IMAGES } from "@/lib/barterOffer";
import { validateImageFiles } from "@/lib/utils";

const revokeAll = (photos) => photos.forEach(({ url }) => URL.revokeObjectURL(url));

/**
 * The photos chosen for an offer, each with a preview URL that is released
 * when the photos change or the form goes away. A bad choice is reported
 * through onProblem and leaves the photos as they were.
 */
export function useOfferPhotos(onProblem) {
  const [photos, setPhotos] = useState([]);
  const current = useRef(photos);

  useEffect(() => {
    current.current = photos;
  }, [photos]);

  useEffect(() => () => revokeAll(current.current), []);

  const replacePhotos = (files) => {
    revokeAll(photos);
    setPhotos(files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  };

  const choosePhotos = (event) => {
    const selected = Array.from(event.target.files || []);
    if (selected.length === 0) {
      replacePhotos([]);
      return;
    }

    const { isValid, error } = validateImageFiles(selected, {
      maxFiles: MAX_BARTER_IMAGES,
      maxFilesError: "You can upload up to 3 images.",
    });
    if (!isValid) {
      onProblem(error);
      event.target.value = "";
      return;
    }

    onProblem("");
    replacePhotos(selected);
  };

  return { photos, files: photos.map(({ file }) => file), choosePhotos };
}
