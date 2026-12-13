import { useState } from "react";
import { barterService } from "@/lib";
import {
  EMPTY_OFFER,
  OFFER_FIELDS,
  buildBarterRequest,
  describeCreateBarterError,
  getListingId,
  validateBarterOffer,
} from "@/lib/barterOffer";

export const offerFieldId = (field) => `barter-${field}`;

/**
 * The create barter form, from choosing a listing to sending the offer.
 * Given a listing to start from, it opens on the offer.
 */
export function useBarterOffer({ initialTargetListing, ownListings, onClose, onCreated }) {
  const initialTargetId = getListingId(initialTargetListing);
  const [step, setStep] = useState(initialTargetId ? 2 : 1);
  const [selectedListing, setSelectedListing] = useState(initialTargetId ? initialTargetListing : null);
  const [offer, setOffer] = useState(() => ({ ...EMPTY_OFFER, targetListingId: initialTargetId || "" }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const offeredListing =
    ownListings.find((listing) => String(getListingId(listing)) === String(offer.offeredListingId)) || null;

  const chooseTarget = (listing) => {
    setOffer((prev) => ({ ...prev, targetListingId: getListingId(listing) }));
    setSelectedListing(listing);
    setSubmitError("");
    setStep(2);
  };

  const goBack = () => {
    setSubmitError("");
    setStep(1);
  };

  const setField = (field, value) => {
    setOffer((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const problems = validateBarterOffer(offer, offeredListing, selectedListing);
    setErrors(problems);
    const first = OFFER_FIELDS.find((field) => problems[field]);
    if (first) {
      document.getElementById(offerFieldId(first))?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      await barterService.createBarterRequest(buildBarterRequest(offer));
    } catch (err) {
      setSubmitError(describeCreateBarterError(err));
      setSubmitting(false);
      return;
    }

    onClose();
    await onCreated?.();
  };

  return {
    step,
    goBack,
    selectedListing,
    chooseTarget,
    offer,
    offeredListing,
    setField,
    errors,
    submitting,
    submitError,
    handleSubmit,
  };
}
