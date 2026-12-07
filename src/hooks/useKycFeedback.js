import { useCallback, useState } from "react";

/** Success and error messages shown above the KYC review panels. */
export const useKycFeedback = () => {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const clear = useCallback(() => {
    setSuccess("");
    setError("");
  }, []);
  const clearError = useCallback(() => setError(""), []);
  const showSuccess = useCallback((message) => setSuccess(message), []);
  const showError = useCallback((message) => setError(message), []);

  return { success, error, clear, clearError, showSuccess, showError };
};
