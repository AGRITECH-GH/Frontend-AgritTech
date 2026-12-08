import { useEffect, useState } from "react";
import * as chatService from "@/lib/chatService";
import { logger } from "@/lib/logger";
import { withSentMessage } from "@/lib/messages";

export const CONVERSATIONS_POLL_MS = 10000;

/** The user's conversations, refreshed every 10 seconds to keep unread counts fresh. */
export function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    chatService
      .getConversations()
      .then((data) => {
        setConversations(data);
        setError(null);
      })
      .catch(() => setError("Failed to load conversations"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        setConversations(await chatService.getConversations());
      } catch (err) {
        // The next poll retries; the list keeps its last state.
        logger.warn("Conversation poll failed:", err);
      }
    }, CONVERSATIONS_POLL_MS);
    return () => clearInterval(interval);
  }, []);

  const recordSent = (conversationId, message) =>
    setConversations((prev) => withSentMessage(prev, conversationId, message));

  return { conversations, loading, error, recordSent };
}
