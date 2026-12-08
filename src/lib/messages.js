/**
 * Messages: how times, people and the conversation list are shown.
 */

/** "5 minutes ago", "yesterday", "3 days ago". */
export const formatTimeAgo = (date) => {
  const diff = Math.round((new Date(date) - Date.now()) / 1000);
  const fmt = new Intl.RelativeTimeFormat("en-GH", { numeric: "auto" });
  if (Math.abs(diff) < 60) return fmt.format(Math.round(diff), "second");
  if (Math.abs(diff) < 3600) return fmt.format(Math.round(diff / 60), "minute");
  if (Math.abs(diff) < 86400) return fmt.format(Math.round(diff / 3600), "hour");
  return fmt.format(Math.round(diff / 86400), "day");
};

/** The first letter of a name, or "?" without one. */
export const getInitial = (name) => name?.[0]?.toUpperCase() ?? "?";

export const isOwnMessage = (message, userId) =>
  message.senderId === userId || message.sender?.id === userId;

/** The list after a message was sent: it becomes the conversation's preview. */
export const withSentMessage = (conversations, conversationId, message) =>
  conversations.map((conversation) =>
    conversation.id === conversationId
      ? { ...conversation, lastMessage: message, unreadCount: 0 }
      : conversation,
  );
