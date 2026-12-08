import { AlertCircle, ArrowLeft, Loader2, MessageSquare } from "lucide-react";
import ConversationItem from "./ConversationItem";

const ListBody = ({ list, activeId, onOpen }) => {
  if (list.loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted" />
      </div>
    );
  }
  if (list.error) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 px-4 text-center">
        <AlertCircle className="h-6 w-6 text-red-400" />
        <p className="text-sm text-muted">{list.error}</p>
      </div>
    );
  }
  if (list.conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 px-4 text-center">
        <MessageSquare className="h-8 w-8 text-muted/40" />
        <p className="text-sm text-muted">No conversations yet</p>
        <p className="text-xs text-muted/70">Start a conversation from any listing page.</p>
      </div>
    );
  }
  return list.conversations.map((conversation) => (
    <ConversationItem
      key={conversation.id}
      conversation={conversation}
      isActive={conversation.id === activeId}
      onClick={() => onOpen(conversation)}
    />
  ));
};

/** The sidebar: every conversation. On small screens it hides while one is open. */
export default function ConversationList({ list, activeId, onOpen, onBack }) {
  return (
    <aside className={`w-full md:w-80 shrink-0 flex-col border-r border-border bg-white overflow-hidden ${activeId ? "hidden md:flex" : "flex"}`}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <button type="button" onClick={onBack} className="rounded-lg p-1 hover:bg-muted/10" aria-label="Go back">
          <ArrowLeft className="h-5 w-5 text-foreground/70" />
        </button>
        <MessageSquare className="h-5 w-5 text-green-600" />
        <h2 className="font-semibold text-foreground">Messages</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        <ListBody list={list} activeId={activeId} onOpen={onOpen} />
      </div>
    </aside>
  );
}
