/**
 * Messages: loading a conversation's pages, merging what arrives, and how
 * times, days and people are shown.
 */

export const MESSAGES_PAGE_SIZE = 30;

export const MESSAGE_MAX_LENGTH = 2000;

/** The counter appears once a message gets this close to the limit. */
export const MESSAGE_COUNTER_FROM = 1800;

/** "5 minutes ago", "yesterday", "3 days ago". */
export const formatTimeAgo = (date) => {
  const diff = Math.round((new Date(date) - Date.now()) / 1000);
  const fmt = new Intl.RelativeTimeFormat("en-GH", { numeric: "auto" });
  if (Math.abs(diff) < 60) return fmt.format(Math.round(diff), "second");
  if (Math.abs(diff) < 3600) return fmt.format(Math.round(diff / 60), "minute");
  if (Math.abs(diff) < 86400) return fmt.format(Math.round(diff / 3600), "hour");
  return fmt.format(Math.round(diff / 86400), "day");
};

/** "14:05" */
export const formatMessageTime = (date) =>
  new Date(date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** "Monday 7 December 2026 at 14:05", for a time's tooltip. */
export const formatFullTime = (date) => {
  const d = new Date(date);
  const day = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return `${day} at ${formatMessageTime(d)}`;
};

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** "Today", "Yesterday", "3 Dec", or "3 Dec 2025" in another year. */
export const formatDayLabel = (date, now = new Date()) => {
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  const d = new Date(date);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
};

/** Messages in runs by day: [{ key, label, messages }]. */
export const groupMessagesByDay = (messages, now = new Date()) =>
  messages.reduce((groups, message) => {
    const key = startOfDay(message.sentAt).toISOString();
    const last = groups[groups.length - 1];
    if (last?.key === key) last.messages.push(message);
    else groups.push({ key, label: formatDayLabel(message.sentAt, now), messages: [message] });
    return groups;
  }, []);

/** The first letter of a name, or "?" without one. */
export const getInitial = (name) => name?.[0]?.toUpperCase() ?? "?";

export const isOwnMessage = (message, userId) =>
  message.senderId === userId || message.sender?.id === userId;

const byTime = (a, b) => new Date(a.sentAt) - new Date(b.sentAt) || String(a.id).localeCompare(String(b.id));

/** Both lists as one, each message once, oldest first. */
export const mergeMessages = (existing, incoming) => {
  const byId = new Map(existing.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort(byTime);
};

/** The page holding the newest messages. */
export const getLastPage = (total, limit = MESSAGES_PAGE_SIZE) => Math.max(1, Math.ceil(total / limit));

/** The conversations in a response: a list, or one under `conversations`. */
export const extractConversations = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.conversations)) return response.conversations;
  return [];
};

/** "2 unread messages" */
export const describeUnread = (count) => `${count} unread message${count === 1 ? "" : "s"}`;

/** Whether a load failed because the conversation isn't there for this user. */
export const isMissingConversation = (err) => err?.status === 404 || err?.status === 403;

/** A send failure the user can act on. */
export const describeSendError = (err) => {
  if (!err?.status) return "We couldn't reach FarmBridge, so your message wasn't sent. Check your connection and try again.";
  if (err.status === 400 && err.message) return err.message;
  return "We couldn't send your message. Please try again.";
};

/**
 * The list after a message was sent: it becomes the conversation's preview,
 * and the conversation moves to the top.
 */
export const withSentMessage = (conversations, conversationId, message) => {
  const sent = conversations.find((conversation) => conversation.id === conversationId);
  if (!sent) return conversations;
  return [
    { ...sent, lastMessage: message, unreadCount: 0 },
    ...conversations.filter((conversation) => conversation.id !== conversationId),
  ];
};

const isNewer = (a, b) => Boolean(a) && (!b || new Date(a.sentAt) > new Date(b.sentAt));

/**
 * A refreshed list, keeping any preview newer than what the server sent: a
 * refresh that started before a send would otherwise put the old one back.
 */
export const mergeConversations = (current, incoming) => {
  const known = new Map(current.map((conversation) => [conversation.id, conversation]));
  return incoming.map((conversation) => {
    const mine = known.get(conversation.id);
    return isNewer(mine?.lastMessage, conversation.lastMessage)
      ? { ...conversation, lastMessage: mine.lastMessage }
      : conversation;
  });
};

/**
 * Who the open conversation is with. The list says; without it, the first
 * message from someone else does.
 */
export const describeCounterpart = (conversation, messages, userId) => {
  if (conversation?.otherUser) return { person: conversation.otherUser, listing: conversation.listing ?? null };
  const theirs = messages.find((message) => !isOwnMessage(message, userId) && message.sender);
  return { person: theirs?.sender ?? null, listing: null };
};
