import { useEffect, useState } from "react";
import * as chatService from "@/lib/chatService";
import { logger } from "@/lib/logger";

export const MESSAGES_POLL_MS = 5000;

/** The open conversation's messages, refreshed every 5 seconds. */
export function useConversationMessages(conversationId, conversations) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversation, setConversation] = useState(null);

  // A new conversation, or a fresh list, starts a load: show it straight away.
  const [loadingFor, setLoadingFor] = useState({ conversationId: undefined, conversations: null });
  if (conversationId && (loadingFor.conversationId !== conversationId || loadingFor.conversations !== conversations)) {
    setLoadingFor({ conversationId, conversations });
    setLoading(true);
    setError(null);
  } else if (!conversationId && loadingFor.conversationId) {
    setLoadingFor({ conversationId: undefined, conversations: null });
  }

  useEffect(() => {
    // With none open the thread isn't shown; the next one replaces all of this.
    if (!conversationId) return;
    chatService
      .getMessages(conversationId)
      .then(({ messages: loaded }) => {
        setMessages(loaded);
        setConversation(conversations.find((c) => c.id === conversationId) ?? null);
      })
      .catch((err) => {
        logger.error("Failed to load messages:", err);
        setError("Couldn't load this conversation. Retrying shortly…");
      })
      .finally(() => setLoading(false));
  }, [conversationId, conversations]);

  useEffect(() => {
    if (!conversationId) return;
    const interval = setInterval(async () => {
      try {
        const { messages: loaded } = await chatService.getMessages(conversationId);
        setMessages(loaded);
        setError(null);
      } catch (err) {
        // The next poll retries; the open conversation keeps its last messages.
        logger.warn("Message poll failed:", err);
      }
    }, MESSAGES_POLL_MS);
    return () => clearInterval(interval);
  }, [conversationId]);

  const addMessage = (message) => setMessages((prev) => [...prev, message]);

  return { messages, loading, error, conversation, addMessage };
}
