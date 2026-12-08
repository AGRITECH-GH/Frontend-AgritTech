import { useState } from "react";

/**
 * Moving one order to a new status: which change is in flight, why the
 * last one failed, and whether a cancellation is waiting to be confirmed.
 */
export function useOrderStatusChange(orderId, onUpdateStatus) {
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [statusError, setStatusError] = useState("");
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const changeStatus = async (status) => {
    setUpdatingStatus(status);
    setStatusError("");
    try {
      await onUpdateStatus(orderId, status);
    } catch (err) {
      setStatusError(err?.message || "We couldn't update the order. Try again.");
    } finally {
      setUpdatingStatus("");
      setConfirmingCancel(false);
    }
  };

  // Cancelling can't be undone, so it is confirmed first.
  const requestChange = (status) => {
    if (status === "CANCELLED") {
      setStatusError("");
      setConfirmingCancel(true);
      return;
    }
    changeStatus(status);
  };

  return {
    updatingStatus,
    statusError,
    requestChange,
    confirmingCancel,
    confirmCancel: () => changeStatus("CANCELLED"),
    keepOrder: () => setConfirmingCancel(false),
  };
}
