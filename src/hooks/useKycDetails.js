import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { normalizeSubmission } from "@/lib/kycSubmissions";

/**
 * Loads the full KYC record for the selected farmer.
 * Load failures are reported through the shared feedback messages.
 */
export const useKycDetails = (selectedId, { clearError, showError }) => {
  const [submission, setSubmission] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!selectedId) {
        setSubmission(null);
        setRejectReason("");
        return;
      }

      setLoading(true);
      clearError();

      try {
        const response = await adminService.getKYCStatus(selectedId);
        if (cancelled) return;

        const normalized = normalizeSubmission(response?.user || response);
        setSubmission(normalized);
        setRejectReason(normalized.kycRejectReason || "");
      } catch (err) {
        logger.error("Failed to load KYC details:", err);
        if (!cancelled) showError(err.message || "Failed to load KYC details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [selectedId, clearError, showError]);

  return { submission, setSubmission, rejectReason, setRejectReason, loading };
};
