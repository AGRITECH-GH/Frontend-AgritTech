import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { groupMessagesByDay, isOwnMessage } from "@/lib/messages";
import MessageBubble from "./MessageBubble";

/** How close to the bottom still counts as reading the newest messages. */
const NEAR_BOTTOM_PX = 80;

const Centred = ({ children }) => <div className="flex flex-col items-center gap-3 py-8 text-center text-sm">{children}</div>;

const ThreadState = ({ thread }) => {
  if (thread.missing) {
    return (
      <Centred>
        <p className="text-foreground">This conversation doesn't exist, or it isn't one of yours.</p>
        <Link to="/messages" className="font-semibold text-green-700 hover:underline">
          Back to your conversations
        </Link>
      </Centred>
    );
  }
  if (thread.error && !thread.loaded) {
    return (
      <Centred>
        <p role="alert" className="text-red-600">
          {thread.error}
        </p>
        <Button type="button" variant="outline" onClick={thread.retry}>
          Try again
        </Button>
      </Centred>
    );
  }
  if (thread.loading) {
    return (
      <div role="status" className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted" aria-hidden="true" />
        <span className="sr-only">Loading messages</span>
      </div>
    );
  }
  if (thread.messages.length === 0) {
    return <p className="text-center text-sm text-muted py-8">No messages yet — say hello!</p>;
  }
  return null;
};

/**
 * The messages, grouped by day. It opens at the newest and follows new ones
 * while the reader is at the bottom; scrolled up, it stays put. Loading
 * earlier messages keeps the reader's place.
 */
export default function MessageList({ thread, userId, otherName }) {
  const scrollRef = useRef(null);
  const atBottomRef = useRef(true);
  const previousRef = useRef({ first: null, last: null, height: 0 });

  const messages = thread.messages;
  const first = messages[0]?.id ?? null;
  const last = messages[messages.length - 1] ?? null;

  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const previous = previousRef.current;
    const lastIsMine = last && isOwnMessage(last, userId);

    if (previous.last === null || (last?.id !== previous.last && (atBottomRef.current || lastIsMine))) {
      box.scrollTop = box.scrollHeight;
    } else if (first !== previous.first && last?.id === previous.last) {
      // Earlier messages were added above: keep what the reader was looking at.
      box.scrollTop += box.scrollHeight - previous.height;
    }
    previousRef.current = { first, last: last?.id ?? null, height: box.scrollHeight };
  }, [first, last, userId]);

  const onScroll = () => {
    const box = scrollRef.current;
    atBottomRef.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_BOTTOM_PX;
  };

  const state = <ThreadState thread={thread} />;

  return (
    <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-4 py-4">
      {thread.hasEarlier && (
        <div className="mb-3 flex justify-center">
          <Button type="button" variant="outline" size="sm" onClick={thread.loadEarlier} disabled={thread.loadingEarlier}>
            {thread.loadingEarlier ? "Loading…" : "Load earlier messages"}
          </Button>
        </div>
      )}
      {thread.loaded && messages.length > 0 ? (
        <ol role="log" aria-live="polite" aria-label={otherName ? `Messages with ${otherName}` : "Messages"}>
          {groupMessagesByDay(messages).map((day) => (
            <li key={day.key}>
              <h3 className="my-3 text-center text-xs font-medium text-muted">{day.label}</h3>
              <ol>
                {day.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isMine={isOwnMessage(message, userId)}
                    senderName={otherName}
                  />
                ))}
              </ol>
            </li>
          ))}
        </ol>
      ) : (
        state
      )}
    </div>
  );
}
