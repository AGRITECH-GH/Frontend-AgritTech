import { formatFullTime, formatMessageTime } from "@/lib/messages";

/** One message. Screen readers hear who sent it; sighted users see it from the side and colour. */
export default function MessageBubble({ message, isMine, senderName }) {
  return (
    <li className={`flex ${isMine ? "justify-end" : "justify-start"} mb-2`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
          isMine
            ? "bg-green-600 text-white rounded-br-sm"
            : "bg-white border border-border text-foreground rounded-bl-sm"
        }`}
      >
        <span className="sr-only">{isMine ? "You" : senderName || "They"} said:</span>
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        <p className={`mt-1 text-xs ${isMine ? "text-green-100" : "text-muted"}`}>
          <time dateTime={new Date(message.sentAt).toISOString()} title={formatFullTime(message.sentAt)}>
            {formatMessageTime(message.sentAt)}
          </time>
        </p>
      </div>
    </li>
  );
}
