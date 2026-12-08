import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { isOwnMessage } from "@/lib/messages";
import MessageBubble from "./MessageBubble";

const ListBody = ({ thread, userId }) => {
  if (thread.loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted" />
      </div>
    );
  }
  if (thread.error) {
    return (
      <p role="alert" className="text-center text-sm text-red-600 py-8">
        {thread.error}
      </p>
    );
  }
  if (thread.messages.length === 0) {
    return <p className="text-center text-sm text-muted py-8">No messages yet — say hello!</p>;
  }
  return thread.messages.map((message) => (
    <MessageBubble key={message.id} message={message} isMine={isOwnMessage(message, userId)} />
  ));
};

/** The messages, scrolled to the newest. */
export default function MessageList({ thread, userId }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      <ListBody thread={thread} userId={userId} />
      <div ref={bottomRef} />
    </div>
  );
}
