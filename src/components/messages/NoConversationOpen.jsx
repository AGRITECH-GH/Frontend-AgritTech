import { MessageSquare } from "lucide-react";

export default function NoConversationOpen() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="text-center">
        <MessageSquare className="mx-auto h-12 w-12 text-muted/30" />
        <p className="mt-3 text-sm text-muted">Select a conversation to start messaging</p>
      </div>
    </div>
  );
}
