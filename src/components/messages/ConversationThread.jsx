import { useConversationMessages } from "@/hooks/useConversationMessages";
import { useMessageComposer } from "@/hooks/useMessageComposer";
import { describeCounterpart } from "@/lib/messages";
import MessageComposer from "./MessageComposer";
import MessageList from "./MessageList";
import ThreadHeader from "./ThreadHeader";

/** The open conversation: header, messages and the box to reply in. */
export default function ConversationThread({ conversationId, conversation, userId, onSent }) {
  const thread = useConversationMessages(conversationId);
  const composer = useMessageComposer(conversationId, (message) => {
    thread.addMessage(message);
    onSent(message);
  });
  const { person, listing } = describeCounterpart(conversation, thread.messages, userId);

  return (
    <>
      <ThreadHeader person={person} listing={listing} />
      <MessageList thread={thread} userId={userId} otherName={person?.fullName} />
      {!thread.missing && <MessageComposer composer={composer} />}
    </>
  );
}
