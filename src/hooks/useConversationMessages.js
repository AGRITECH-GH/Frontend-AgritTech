import { useEffect, useRef, useState } from "react";
import * as chatService from "@/lib/chatService";
import { logger } from "@/lib/logger";
import { MESSAGES_PAGE_SIZE, getLastPage, isMissingConversation, mergeMessages } from "@/lib/messages";

export const MESSAGES_POLL_MS = 5000;

const fetchPage = async (conversationId, page) => {
  const response = await chatService.getMessages(conversationId, page, MESSAGES_PAGE_SIZE);
  const messages = Array.isArray(response?.messages) ? response.messages : [];
  return { messages, total: Number(response?.total ?? messages.length) || messages.length };
};

/**
 * The newest messages. The server sorts oldest first, so the newest are on
 * the last page; when that page is short, the one before fills the view.
 */
const fetchNewest = async (conversationId) => {
  const first = await fetchPage(conversationId, 1);
  const lastPage = getLastPage(first.total);
  if (lastPage === 1) return { messages: first.messages, total: first.total, oldestPage: 1 };

  const last = await fetchPage(conversationId, lastPage);
  if (last.messages.length >= MESSAGES_PAGE_SIZE || lastPage === 2) {
    const fill = lastPage === 2 ? first.messages : [];
    return { messages: mergeMessages(fill, last.messages), total: last.total, oldestPage: lastPage === 2 ? 1 : lastPage };
  }
  const before = await fetchPage(conversationId, lastPage - 1);
  return { messages: mergeMessages(before.messages, last.messages), total: last.total, oldestPage: lastPage - 1 };
};

/** Whatever arrived since the last look, from the page the newest message was on. */
const fetchSince = async (conversationId, knownTotal) => {
  const from = getLastPage(knownTotal);
  const first = await fetchPage(conversationId, from);
  let messages = first.messages;
  let total = first.total;
  for (let page = from + 1; page <= getLastPage(total); page += 1) {
    const next = await fetchPage(conversationId, page);
    messages = mergeMessages(messages, next.messages);
    total = next.total;
  }
  return { messages, total };
};

const EMPTY = { messages: [], loaded: false, error: "", missing: false, oldestPage: 1 };

/**
 * The open conversation's messages, checked for new ones every 5 seconds.
 * Earlier pages load on request. A conversation that isn't there for this
 * user stops being checked. Mount it once per conversation (keyed by id).
 */
export function useConversationMessages(conversationId) {
  const [state, setState] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const totalRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return undefined;
    let active = true;
    let stopped = false;
    totalRef.current = null;

    const loadNewest = async () => {
      try {
        const { messages, total, oldestPage } = await fetchNewest(conversationId);
        if (!active) return;
        totalRef.current = total;
        setState({ messages, loaded: true, error: "", missing: false, oldestPage });
      } catch (err) {
        if (!active) return;
        logger.error("Failed to load messages:", err);
        if (isMissingConversation(err)) {
          stopped = true;
          setState({ ...EMPTY, missing: true });
        } else {
          setState((prev) => ({ ...prev, error: "We couldn't load this conversation. We'll keep trying, or you can try again now." }));
        }
      }
    };

    const checkForNew = async () => {
      if (stopped) return;
      if (totalRef.current === null) {
        await loadNewest();
        return;
      }
      try {
        const { messages, total } = await fetchSince(conversationId, totalRef.current);
        if (!active) return;
        totalRef.current = total;
        setState((prev) => ({ ...prev, messages: mergeMessages(prev.messages, messages), error: "" }));
      } catch (err) {
        // The next check retries; the conversation keeps its last messages.
        logger.warn("Message poll failed:", err);
      }
    };

    loadNewest();
    const interval = setInterval(checkForNew, MESSAGES_POLL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [conversationId, attempt]);

  const loadEarlier = async () => {
    if (loadingEarlier || state.oldestPage <= 1) return;
    const page = state.oldestPage - 1;
    setLoadingEarlier(true);
    try {
      const { messages } = await fetchPage(conversationId, page);
      setState((prev) => ({ ...prev, messages: mergeMessages(messages, prev.messages), oldestPage: page }));
    } catch (err) {
      logger.warn("Loading earlier messages failed:", err);
    } finally {
      setLoadingEarlier(false);
    }
  };

  const addMessage = (message) => {
    if (totalRef.current !== null) totalRef.current += 1;
    setState((prev) => ({ ...prev, messages: mergeMessages(prev.messages, [message]) }));
  };

  return {
    messages: state.messages,
    loading: Boolean(conversationId) && !state.loaded && !state.error && !state.missing,
    loaded: state.loaded,
    error: state.error,
    missing: state.missing,
    hasEarlier: state.loaded && state.oldestPage > 1,
    loadingEarlier,
    loadEarlier,
    retry: () => {
      setState((prev) => ({ ...prev, error: "" }));
      setAttempt((n) => n + 1);
    },
    addMessage,
  };
}
