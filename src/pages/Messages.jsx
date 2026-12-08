import { useParams } from "react-router-dom";
import ConversationList from "@/components/messages/ConversationList";
import ConversationThread from "@/components/messages/ConversationThread";
import NoConversationOpen from "@/components/messages/NoConversationOpen";
import { useAuth } from "@/context/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { getHomePath } from "@/lib/roleHome";

/**
 * Full-screen messages: the conversation list beside the open conversation,
 * or one at a time on small screens.
 */
export default function Messages() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const list = useConversations(conversationId);
  const conversation = list.conversations.find((c) => c.id === conversationId) ?? null;

  return (
    <div className="flex h-[100dvh] bg-surface">
      <ConversationList list={list} activeId={conversationId} homePath={getHomePath(user?.role)} />

      <main className={`flex-1 flex-col overflow-hidden ${!conversationId ? "hidden md:flex" : "flex"}`}>
        {!conversationId ? (
          <NoConversationOpen />
        ) : (
          <ConversationThread
            key={conversationId}
            conversationId={conversationId}
            conversation={conversation}
            userId={user?.id}
            onSent={(message) => list.recordSent(conversationId, message)}
          />
        )}
      </main>
    </div>
  );
}
