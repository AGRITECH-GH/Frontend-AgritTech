import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as chatService from "@/lib/chatService";
import { logger } from "@/lib/logger";
import { getStatusAction } from "@/lib/barterProposals";

/**
 * What can be done to a proposal from the page: changing its status (always
 * confirmed first), messaging the other farmer, and the notice and errors
 * that follow.
 */
export function useProposalActions(updateBarterStatus) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(null); // { proposal, status }
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null); // { tone, message }
  const [messaging, setMessaging] = useState(null);

  const setError = (id, message) => setErrors((prev) => ({ ...prev, [id]: message }));

  const requestChange = (proposal, status) => {
    setNotice(null);
    setError(proposal.id, "");
    setConfirming({ proposal, status });
  };

  const confirmChange = async () => {
    if (!confirming) return;
    const { proposal, status } = confirming;
    const result = await updateBarterStatus(proposal.id, status);
    setConfirming(null);
    if (result?.success) setNotice({ tone: "success", message: getStatusAction(proposal, status).done(proposal) });
    else setError(proposal.id, result?.error || "We couldn't update this proposal. Please try again.");
  };

  const messageOtherParty = async (proposal) => {
    if (!proposal.otherPartyId) return;
    setError(proposal.id, "");
    setMessaging(proposal.id);
    try {
      const conversation = await chatService.getOrCreateConversation(
        proposal.otherPartyId,
        proposal.targetListing?.id ?? null,
      );
      navigate(`/messages/${conversation.id}`);
    } catch (err) {
      logger.error("Failed to open conversation:", err);
      setError(proposal.id, "We couldn't open a conversation. Please try again.");
      setMessaging(null);
    }
  };

  return {
    confirming,
    requestChange,
    confirmChange,
    keep: () => setConfirming(null),
    errors,
    notice,
    setNotice,
    messaging,
    messageOtherParty,
  };
}
