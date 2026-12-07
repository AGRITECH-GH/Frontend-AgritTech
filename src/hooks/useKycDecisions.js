import { useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  getEmailDeliveryActionLabel,
  getEmailDeliveryState,
  normalizeSubmission,
} from "@/lib/kycSubmissions";

const DECISIONS = {
  approve: {
    status: "APPROVED",
    emailAction: "approval",
    call: (userId) => adminService.approveKYC(userId),
    delivered: "KYC approved and notification email delivered.",
    undelivered: "KYC approved, but the notification email could not be delivered.",
    failed: "Failed to approve KYC.",
    logMessage: "Failed to approve KYC:",
  },
  reject: {
    status: "REJECTED",
    emailAction: "rejection",
    call: (userId, reason) => adminService.rejectKYC(userId, reason),
    delivered: "KYC rejected and notification email delivered.",
    undelivered: "KYC rejected, but the notification email could not be delivered.",
    failed: "Failed to reject KYC.",
    logMessage: "Failed to reject KYC:",
  },
};

/**
 * Approve, reject and resend actions for the selected submission, plus the
 * email delivery results recorded during this session.
 */
export const useKycDecisions = ({ queue, details, feedback }) => {
  const [deciding, setDeciding] = useState(false);
  const [deliveryByUser, setDeliveryByUser] = useState({});
  const submission = details.submission;

  const recordDelivery = (userId, delivered, emailAction) =>
    setDeliveryByUser((current) => ({ ...current, [userId]: { delivered, emailAction } }));

  /** Runs a call with the shared loading flag and resets the messages first. */
  const perform = async (call, logMessage, fallbackError) => {
    setDeciding(true);
    feedback.clear();
    try {
      const response = await call();
      const delivered = response?.emailNotificationSent !== false;
      const nextUser = normalizeSubmission(response?.user || submission);
      details.setSubmission(nextUser);
      return { response, delivered, nextUser };
    } catch (err) {
      logger.error(logMessage, err);
      feedback.showError(err.message || fallbackError);
      return null;
    } finally {
      setDeciding(false);
    }
  };

  const decide = async (decision, reason) => {
    const config = DECISIONS[decision];
    const userId = submission.id;
    const result = await perform(() => config.call(userId, reason), config.logMessage, config.failed);
    if (!result) return;

    recordDelivery(userId, result.delivered, config.emailAction);
    queue.showDecision(userId, config.status);
    feedback.showSuccess(result.delivered ? config.delivered : config.undelivered);
  };

  const approve = () => {
    if (!submission?.id) return;
    decide("approve");
  };

  const reject = () => {
    if (!submission?.id) return;

    const reason = details.rejectReason.trim();
    if (!reason) {
      feedback.showError("A rejection reason is required.");
      return;
    }
    decide("reject", reason);
  };

  const resendEmail = async () => {
    if (!submission?.id || submission.kycStatus === "PENDING") return;

    const userId = submission.id;
    const result = await perform(
      () => adminService.resendKYCDecisionEmail(userId),
      "Failed to resend KYC email:",
      "Failed to resend KYC email.",
    );
    if (!result) return;

    recordDelivery(userId, result.delivered, "resend");
    queue.replaceSubmission(result.nextUser);

    if (result.delivered) {
      feedback.showSuccess(result.response?.message || "KYC decision email resent successfully.");
    } else {
      feedback.showError(result.response?.message || "KYC decision email could not be delivered.");
    }
  };

  /** The latest delivery result: this session's first, then the stored one. */
  const deliveryFor = (item) => {
    const recorded = deliveryByUser[item.id];
    return {
      state: recorded?.delivered ?? getEmailDeliveryState(item),
      action: getEmailDeliveryActionLabel(recorded?.emailAction || item.kycEmailLastAction),
    };
  };

  return { deciding, approve, reject, resendEmail, deliveryFor };
};
