import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import PersonAvatar from "./PersonAvatar";

/** Who the conversation is with, and the listing it is about. On small screens, the way back to the list. */
export default function ThreadHeader({ person, listing }) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-white px-4 py-3 shrink-0">
      <Link to="/messages" className="md:hidden rounded-lg p-1 hover:bg-muted/10" aria-label="Back to conversations">
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </Link>
      {person && (
        <>
          <PersonAvatar person={person} size="sm" />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-foreground">{person.fullName}</h2>
            {listing && (
              <Link to={`/marketplace/${listing.id}`} className="block truncate text-xs text-green-700 hover:underline">
                {listing.title}
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
