import { useState } from "react";

/** Moving one order to a new status: which change is in flight, and why the last one failed. */
export function useOrderStatusChange(orderId, onUpdateStatus) {
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [statusError, setStatusError] = useState("");

  const changeStatus = async (status) => {
    setUpdatingStatus(status);
    setStatusError("");
    try {
      await onUpdateStatus(orderId, status);
    } catch (err) {
      setStatusError(err?.message || "Failed to update status");
    } finally {
      setUpdatingStatus("");
    }
  };

  return { updatingStatus, statusError, changeStatus };
}
