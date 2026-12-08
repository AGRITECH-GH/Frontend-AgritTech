import { useEffect, useRef, useState } from "react";

const CLOSE_AFTER_MS = 750;

/**
 * The offer open in the details dialog. Accepting or declining it there
 * shows the new status for a moment, then closes; a failure stays open
 * with its message.
 */
export function useOfferReview({ acceptOffer, declineOffer }) {
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [error, setError] = useState("");
  const [previewStatus, setPreviewStatus] = useState("");
  const closeTimer = useRef(null);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const close = () => {
    setError("");
    setPreviewStatus("");
    setSelectedTrade(null);
  };

  const answer = async (send, status, fallback) => {
    if (!selectedTrade?.id) return;

    setError("");
    const result = await send(selectedTrade.id);
    if (!result?.success) {
      setError(result?.error || fallback);
      return;
    }

    setSelectedTrade((prev) => (prev ? { ...prev, status } : prev));
    setPreviewStatus(status);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setPreviewStatus("");
      setSelectedTrade(null);
    }, CLOSE_AFTER_MS);
  };

  return {
    selectedTrade,
    open: setSelectedTrade,
    close,
    error,
    previewStatus,
    accept: () => answer(acceptOffer, "accepted", "Failed to accept barter offer."),
    decline: () => answer(declineOffer, "rejected", "Failed to decline barter offer."),
  };
}
