import ModalDialog from "@/components/ui/ModalDialog";
import { describeDirection } from "@/lib/barterProposals";
import BarterItemImage from "./BarterItemImage";

const getListingTitle = (listing) => listing?.title || listing?.name || listing?.productName || "Not specified";

const getListingQuantity = (listing, fallbackQuantity) => {
  const quantity = listing?.quantityAvailable ?? listing?.quantity ?? fallbackQuantity ?? null;
  if (quantity === null || quantity === undefined || quantity === "" || Number.isNaN(Number(quantity))) return "";
  return listing?.unit ? `${quantity} ${String(listing.unit).toLowerCase()}` : String(quantity);
};

const getListingImage = (listing, images) => {
  const first = Array.isArray(listing?.images) ? listing.images[0] : null;
  const fromListing =
    (typeof first === "string" ? first : first?.imageUrl || first?.url) || listing?.imageUrl || listing?.image;
  if (fromListing) return fromListing;
  const offered = Array.isArray(images) ? images[0] : null;
  return typeof offered === "string" ? offered : offered?.imageUrl || offered?.url || null;
};

/**
 * The two items of the trade. Proposals seen from the user's side carry
 * `sides` (what they give and get); others fall back to offered/requested.
 */
const describeItems = (trade) => {
  if (trade.sides) {
    return [
      { label: "You give", ...trade.sides.give },
      { label: "You get", ...trade.sides.get },
    ];
  }
  return [
    {
      label: "Item offered",
      title: trade.offeredListing ? getListingTitle(trade.offeredListing) : trade.offeredDescription || "Not specified",
      amount: getListingQuantity(trade.offeredListing, trade.offeredQuantity),
      imageUrl: getListingImage(trade.offeredListing, trade.offeredImages),
    },
    {
      label: "Item requested",
      title: getListingTitle(trade.targetListing),
      amount: "",
      imageUrl: getListingImage(trade.targetListing),
    },
  ];
};

const ItemPreview = ({ item }) => (
  <div className="rounded-xl border border-border/60 bg-surface p-3">
    <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">{item.label}</p>
    <BarterItemImage url={item.imageUrl} className="mb-3 h-36 w-full rounded-lg" />
    <p className="text-sm font-semibold text-foreground">{item.title}</p>
    {item.amount && <p className="mt-1 text-xs text-muted">Quantity: {item.amount}</p>}
  </div>
);

const STATUS_BADGE = {
  accepted: "border-green-200 bg-green-50 text-green-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  cancelled: "border-slate-200 bg-slate-50 text-slate-600",
  pending: "border-orange-200 bg-orange-50 text-orange-700",
};

const TradeDetailsModal = ({
  isOpen,
  onClose,
  trade,
  canAccept = false,
  canDecline = false,
  onAccept,
  onDecline,
  declineLabel = "Decline",
  isSubmitting = false,
  actionError = "",
  previewStatus = "",
}) => {
  if (!isOpen || !trade) return null;

  const status = (previewStatus || trade.status || "pending").toLowerCase();
  const person = trade.otherPartyName ? describeDirection(trade) : `From ${trade.requesterName || "Unknown"}`;

  return (
    <ModalDialog
      id="trade-details"
      title="Trade Details"
      description="The items, quantities and message in this proposal."
      onDismiss={onClose}
      size="lg"
    >
      <div className="mt-4 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-surface px-4 py-3 text-sm text-foreground/90">
        <p className="font-semibold text-foreground">{person}</p>
        <span
          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
            STATUS_BADGE[status] || STATUS_BADGE.pending
          } ${previewStatus ? "animate-pulse" : ""}`}
        >
          {status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {describeItems(trade).map((item) => (
          <ItemPreview key={item.label} item={item} />
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-border/60 bg-surface p-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Message</p>
        <p className="mt-1 text-sm text-foreground/90">{trade.message?.trim() || "No message provided."}</p>
      </div>

      {actionError && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="mr-auto rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
        >
          Close
        </button>
        {canDecline && (
          <button
            type="button"
            onClick={onDecline}
            disabled={isSubmitting}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Processing..." : declineLabel}
          </button>
        )}
        {canAccept && (
          <button
            type="button"
            onClick={onAccept}
            disabled={isSubmitting}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Processing..." : "Accept"}
          </button>
        )}
      </div>
    </ModalDialog>
  );
};

export default TradeDetailsModal;
