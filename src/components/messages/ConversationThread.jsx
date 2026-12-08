import { useMessageComposer } from "@/hooks/useMessageComposer";
import MessageComposer from "./MessageComposer";
import MessageList from "./MessageList";
import ThreadHeader from "./ThreadHeader";

/** The open conversation: header, messages and the box to reply in. */
export default function ConversationThread({ conversationId, thread, userId, onSent, onBack }) {
  const composer = useMessageComposer(conversationId, onSent);
  return (
    <>
      <ThreadHeader conversation={thread.conversation} onBack={onBack} />
      <MessageList thread={thread} userId={userId} />
      <MessageComposer composer={composer} />
    </>
  );
}
