import { useEffect, useState } from "react";
import * as chatService from "@/lib/chatService";
import { logger } from "@/lib/logger";
import { extractConversations, mergeConversations, withSentMessage } from "@/lib/messages";

export const CONVERSATIONS_POLL_MS = 10000;

const markRead = (conversations, ids) =>
  conversations.map((conversation) =>
    ids.includes(conversation.id) && conversation.unreadCount ? { ...conversation, unreadCount: 0 } : conversation,
  );

/**
 * The user's conversations, refreshed every 10 seconds to keep unread counts
 * fresh. Opening a conversation reads it, so its count is cleared here at once
 * rather than at the next refresh.
 */
export function useConversations(activeId) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const [shownActive, setShownActive] = useState(activeId);
  if (shownActive !== activeId) {
    setShownActive(activeId);
    setConversations((prev) => markRead(prev, [shownActive, activeId]));
  }

  useEffect(() => {
    let cancelled = false;
    chatService
      .getConversations()
      .then((data) => {
        if (cancelled) return;
        setConversations(extractConversations(data));
        setError(null);
      })
      .catch((err) => {
        logger.error("Failed to load conversations:", err);
        if (!cancelled) setError("We couldn't load your conversations.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const data = await chatService.getConversations();
        setConversations((prev) => markRead(mergeConversations(prev, extractConversations(data)), [activeId]));
        setError(null);
      } catch (err) {
        // The next poll retries; the list keeps its last state.
        logger.warn("Conversation poll failed:", err);
      }
    }, CONVERSATIONS_POLL_MS);
    return () => clearInterval(interval);
  }, [activeId]);

  const retry = () => {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  };

  const recordSent = (conversationId, message) =>
    setConversations((prev) => withSentMessage(prev, conversationId, message));

  return { conversations, loading, error, retry, recordSent };
}
