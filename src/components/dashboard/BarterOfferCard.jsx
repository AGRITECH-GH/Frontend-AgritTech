/** One incoming offer: opening it reviews it, or it can be declined here. */
export default function BarterOfferCard({ offer, processing, onReview, onDecline }) {
  return (
    <button
      type="button"
      onClick={() => onReview?.(offer)}
      className="w-full text-left cursor-pointer rounded-xl border border-border/60 bg-surface p-4"
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">{offer?.category || "Barter"}</span>
        <span className="text-xs text-muted">{offer?.timeAgo || "Now"}</span>
      </div>

      <p className="mb-3 text-sm text-foreground/80">{offer?.description || "No description provided."}</p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onReview?.(offer);
          }}
          disabled={processing}
          className="flex-1 rounded-lg bg-primary py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {processing ? "Processing..." : "Review"}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDecline(offer?.id);
          }}
          disabled={processing}
          className="flex-1 rounded-lg border border-border py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-70"
        >
          Decline
        </button>
      </div>
    </button>
  );
}
