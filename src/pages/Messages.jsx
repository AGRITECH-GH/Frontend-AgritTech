import { useNavigate, useParams } from "react-router-dom";
import ConversationList from "@/components/messages/ConversationList";
import ConversationThread from "@/components/messages/ConversationThread";
import NoConversationOpen from "@/components/messages/NoConversationOpen";
import { useAuth } from "@/context/useAuth";
import { useConversationMessages } from "@/hooks/useConversationMessages";
import { useConversations } from "@/hooks/useConversations";

export default function Messages() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const list = useConversations();
  const thread = useConversationMessages(conversationId, list.conversations);

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/marketplace");
  };

  const recordSent = (message) => {
    thread.addMessage(message);
    list.recordSent(conversationId, message);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-surface">
      <ConversationList
        list={list}
        activeId={conversationId}
        onOpen={(conversation) => navigate(`/messages/${conversation.id}`)}
        onBack={goBack}
      />

      <main className={`flex-1 flex-col overflow-hidden ${!conversationId ? "hidden md:flex" : "flex"}`}>
        {!conversationId ? (
          <NoConversationOpen />
        ) : (
          <ConversationThread
            conversationId={conversationId}
            thread={thread}
            userId={user?.id}
            onSent={recordSent}
            onBack={goBack}
          />
        )}
      </main>
    </div>
  );
}
