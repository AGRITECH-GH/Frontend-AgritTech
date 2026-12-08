import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import PersonAvatar from "./PersonAvatar";

/** Who the conversation is with, and the listing it is about. */
export default function ThreadHeader({ conversation, onBack }) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-white px-4 py-3 shrink-0">
      <button type="button" onClick={onBack} className="md:hidden rounded-lg p-1 hover:bg-muted/10" aria-label="Back">
        <ArrowLeft className="h-5 w-5" />
      </button>
      {conversation && (
        <>
          <PersonAvatar person={conversation.otherUser} size="sm" />
          <div>
            <p className="text-sm font-semibold text-foreground">{conversation.otherUser?.fullName}</p>
            {conversation.listing && (
              <Link to={`/marketplace/${conversation.listing.id}`} className="text-xs text-green-700 hover:underline">
                {conversation.listing.title}
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
