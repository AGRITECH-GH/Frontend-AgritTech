import { useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  getEmailDeliveryActionLabel,
  getEmailDeliveryState,
  mergeSubmission,
} from "@/lib/kycSubmissions";

const DECISIONS = {
  approve: {
    status: "APPROVED",
    emailAction: "APPROVE",
    call: (userId) => adminService.approveKYC(userId),
    delivered: "KYC approved and notification email delivered.",
    undelivered: "KYC approved, but the notification email could not be delivered.",
    failed: "Failed to approve KYC.",
    logMessage: "Failed to approve KYC:",
  },
  reject: {
    status: "REJECTED",
    emailAction: "REJECT",
    call: (userId, reason) => adminService.rejectKYC(userId, reason),
    delivered: "KYC rejected and notification email delivered.",
    undelivered: "KYC rejected, but the notification email could not be delivered.",
    failed: "Failed to reject KYC.",
    logMessage: "Failed to reject KYC:",
  },
};

/**
 * Approve, reject and resend actions for the selected submission, plus the
 * email delivery results recorded during this session. Approving and
 * rejecting are asked for first (`request`) and only run once confirmed.
 */
export const useKycDecisions = ({ queue, details, feedback }) => {
  const [deciding, setDeciding] = useState(false);
  const [confirming, setConfirming] = useState(null);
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
      const nextUser = mergeSubmission(submission, response?.user);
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

  /** Opens the confirmation; a rejection needs its reason first. */
  const request = (decision) => {
    if (!submission?.id) return;
    if (decision === "reject" && !details.rejectReason.trim()) {
      feedback.showError("A rejection reason is required.");
      return;
    }
    setConfirming(decision);
  };

  const confirm = () => {
    const decision = confirming;
    setConfirming(null);
    if (!decision || !submission?.id) return;
    decide(decision, decision === "reject" ? details.rejectReason.trim() : undefined);
  };

  const cancel = () => setConfirming(null);

  const resendEmail = async () => {
    if (!submission?.id || submission.kycStatus === "PENDING") return;

    const userId = submission.id;
    const result = await perform(
      () => adminService.resendKYCDecisionEmail(userId),
      "Failed to resend KYC email:",
      "Failed to resend KYC email.",
    );
    if (!result) return;

    recordDelivery(userId, result.delivered, "RESEND");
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
      action: getEmailDeliveryActionLabel(
        recorded?.emailAction || item.kycEmailLastAction,
        item.kycEmailLastStatus || item.kycStatus,
      ),
    };
  };

  return {
    deciding,
    confirming,
    request,
    confirm,
    cancel,
    resendEmail,
    deliveryFor,
  };
};
