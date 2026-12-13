import { STATUS_ACTIONS } from "@/lib/barterProposals";
import { describeOffer, describeOfferDate } from "@/lib/farmerDashboard";

/** One offer waiting for a reply: what's offered, then view it or reject it. */
export default function BarterOfferCard({ offer, updating, error, onView, onReject }) {
  return (
    <li className="rounded-xl border border-border/60 bg-surface p-4">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold text-foreground">{offer.otherPartyName}</p>
        <span className="shrink-0 text-xs text-muted">{describeOfferDate(offer)}</span>
      </div>
      <p className="text-sm text-foreground/80">{describeOffer(offer)}</p>
      {offer.message && <p className="mt-1 line-clamp-2 text-xs italic text-muted">“{offer.message}”</p>}

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => onView(offer)}
          disabled={updating}
          className="flex-1 rounded-lg bg-primary py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          View offer
        </button>
        <button
          type="button"
          onClick={() => onReject(offer)}
          disabled={updating}
          className="flex-1 rounded-lg border border-border bg-white py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-70"
        >
          {updating ? "Updating…" : STATUS_ACTIONS.rejected.button}
        </button>
      </div>
    </li>
  );
}
