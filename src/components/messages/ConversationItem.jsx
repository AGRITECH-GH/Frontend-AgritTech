import { Link } from "react-router-dom";
import { describeUnread, formatTimeAgo } from "@/lib/messages";
import PersonAvatar from "./PersonAvatar";

export default function ConversationItem({ conversation, isActive }) {
  const unread = isActive ? 0 : conversation.unreadCount;
  return (
    <li>
      <Link
        to={`/messages/${conversation.id}`}
        aria-current={isActive ? "page" : undefined}
        className={`block w-full text-left px-4 py-3 border-b border-border/50 hover:bg-green-50/60 transition-colors ${
          isActive ? "bg-green-50 border-l-2 border-l-green-600" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <PersonAvatar person={conversation.otherUser} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground truncate">{conversation.otherUser?.fullName}</span>
              {conversation.lastMessage && (
                <span className="text-xs text-muted shrink-0 ml-2">{formatTimeAgo(conversation.lastMessage.sentAt)}</span>
              )}
            </div>
            {conversation.listing && (
              <p className="text-xs text-green-700 truncate font-medium">{conversation.listing.title}</p>
            )}
            <p className="text-xs text-muted truncate mt-0.5">{conversation.lastMessage?.content ?? "No messages yet"}</p>
          </div>
          {unread > 0 && (
            <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs text-white font-bold">
              <span aria-hidden="true">{unread}</span>
              <span className="sr-only">{describeUnread(unread)}</span>
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
