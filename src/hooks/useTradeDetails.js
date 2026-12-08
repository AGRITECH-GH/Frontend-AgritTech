import { useEffect, useRef, useState } from "react";

/** How long the new status shows in the dialog before it closes. */
const CLOSE_AFTER_STATUS_MS = 750;

/**
 * The trade details dialog: which proposal is open, and accepting or
 * declining it from there. After a change the dialog shows the new status
 * briefly, then closes.
 */
export function useTradeDetails(updateBarterStatus) {
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [error, setError] = useState("");
  const [statusPreview, setStatusPreview] = useState("");
  const closeTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const changeStatus = async (newStatus) => {
    if (!selectedTrade?.id) return;
    setError("");
    const result = await updateBarterStatus(selectedTrade.id, newStatus);
    if (result?.success) {
      setSelectedTrade((prev) => (prev ? { ...prev, status: newStatus.toLowerCase() } : prev));
      setStatusPreview(newStatus.toLowerCase());
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setStatusPreview("");
        setSelectedTrade(null);
      }, CLOSE_AFTER_STATUS_MS);
      return;
    }
    setError(result?.error || "Failed to update barter request.");
  };

  return {
    selectedTrade,
    open: setSelectedTrade,
    close: () => {
      setError("");
      setStatusPreview("");
      setSelectedTrade(null);
    },
    error,
    statusPreview,
    canAccept: Boolean(selectedTrade?.canAcceptReject),
    canDecline: Boolean(selectedTrade?.canAcceptReject || selectedTrade?.canCancel),
    accept: () => changeStatus("accepted"),
    decline: () => changeStatus(selectedTrade?.canCancel ? "cancelled" : "rejected"),
  };
}
