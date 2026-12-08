import { AlertCircle, ArrowLeft, Loader2, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ConversationItem from "./ConversationItem";

const ListBody = ({ list, activeId }) => {
  if (list.loading) {
    return (
      <div role="status" className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted" aria-hidden="true" />
        <span className="sr-only">Loading conversations</span>
      </div>
    );
  }
  if (list.error && list.conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 px-4 text-center">
        <AlertCircle className="h-6 w-6 text-red-400" aria-hidden="true" />
        <p role="alert" className="text-sm text-muted">
          {list.error}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={list.retry}>
          Try again
        </Button>
      </div>
    );
  }
  if (list.conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 px-4 text-center">
        <MessageSquare className="h-8 w-8 text-muted/40" aria-hidden="true" />
        <p className="text-sm text-muted">No conversations yet</p>
        <p className="text-xs text-muted/70">
          Start one from a listing:{" "}
          <Link to="/marketplace" className="font-semibold text-green-700 hover:underline">
            browse the marketplace
          </Link>
        </p>
      </div>
    );
  }
  return (
    <ul>
      {list.conversations.map((conversation) => (
        <ConversationItem key={conversation.id} conversation={conversation} isActive={conversation.id === activeId} />
      ))}
    </ul>
  );
};

/** The sidebar: every conversation. On small screens it hides while one is open. */
export default function ConversationList({ list, activeId, homePath }) {
  return (
    <aside
      aria-label="Conversations"
      className={`w-full md:w-80 shrink-0 flex-col border-r border-border bg-white overflow-hidden ${activeId ? "hidden md:flex" : "flex"}`}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <Link to={homePath} className="rounded-lg p-1 hover:bg-muted/10" aria-label="Leave messages">
          <ArrowLeft className="h-5 w-5 text-foreground/70" aria-hidden="true" />
        </Link>
        <MessageSquare className="h-5 w-5 text-green-600" aria-hidden="true" />
        <h1 className="font-semibold text-foreground">Messages</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        <ListBody list={list} activeId={activeId} />
      </div>
    </aside>
  );
}
