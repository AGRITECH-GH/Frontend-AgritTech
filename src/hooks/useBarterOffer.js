import { useState } from "react";
import { barterService } from "@/lib";
import {
  EMPTY_OFFER,
  buildBarterRequest,
  describeCreateBarterError,
  getListingId,
  readBarterId,
  validateBarterOffer,
} from "@/lib/barterOffer";
import { logger } from "@/lib/logger";
import { useOfferPhotos } from "@/hooks/useOfferPhotos";

/**
 * The create barter form, from choosing a listing to sending the offer.
 * Given a listing to start from, it opens on the offer.
 */
export function useBarterOffer({ initialTargetListing, onClose, onCreated }) {
  const initialTargetId = getListingId(initialTargetListing);
  const [step, setStep] = useState(initialTargetId ? 2 : 1);
  const [selectedListing, setSelectedListing] = useState(initialTargetId ? initialTargetListing : null);
  const [offer, setOffer] = useState(() => ({ ...EMPTY_OFFER, targetListingId: initialTargetId || "" }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const photos = useOfferPhotos(setSubmitError);

  const chooseTarget = (listing) => {
    setOffer((prev) => ({ ...prev, targetListingId: getListingId(listing) }));
    setSelectedListing(listing);
    setStep(2);
  };

  const setField = (field, value) => {
    setOffer((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const problems = validateBarterOffer(offer);
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const created = await barterService.createBarterRequest(buildBarterRequest(offer));
      const barterId = readBarterId(created);

      // The proposal exists from here on: a photo failure mustn't invite a
      // second try that would send it twice.
      let photosFailed = false;
      if (barterId && photos.files.length > 0) {
        try {
          await barterService.uploadBarterImages(barterId, photos.files);
        } catch (uploadError) {
          logger.error("Barter photos failed to upload:", uploadError);
          photosFailed = true;
        }
      }

      onClose();
      await onCreated?.({ photosFailed });
    } catch (err) {
      setSubmitError(describeCreateBarterError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    step,
    goBack: () => setStep(1),
    selectedListing,
    chooseTarget,
    offer,
    setField,
    errors,
    submitting,
    submitError,
    photos: photos.photos,
    choosePhotos: photos.choosePhotos,
    handleSubmit,
  };
}
