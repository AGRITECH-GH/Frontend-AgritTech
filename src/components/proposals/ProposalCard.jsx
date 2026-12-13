import { ArrowLeftRight, CheckCircle, Clock, Loader2, XCircle } from "lucide-react";
import { STATUS_ACTIONS, STATUS_LABELS, getStatusAction } from "@/lib/barterProposals";
import BarterItemImage from "./BarterItemImage";

const STATUS_STYLES = {
  pending: { className: "border-orange-200 bg-orange-50 text-orange-600", Icon: Clock },
  accepted: { className: "border-green-200 bg-green-50 text-green-600", Icon: CheckCircle },
  rejected: { className: "border-red-200 bg-red-50 text-red-500", Icon: XCircle },
  cancelled: { className: "border-slate-200 bg-slate-50 text-slate-600", Icon: XCircle },
};

const StatusBadge = ({ status }) => {
  const { className, Icon } = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${className}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {STATUS_LABELS[status] || status}
    </span>
  );
};

const Item = ({ label, item, struck }) => (
  <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
    <BarterItemImage url={item.imageUrl} />
    <p className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</p>
    <p className={`text-sm font-semibold ${struck ? "text-muted line-through" : "text-foreground"}`}>{item.title}</p>
    {item.amount && <p className="text-xs text-muted">{item.amount}</p>}
  </div>
);

const Avatar = ({ name, url }) =>
  url ? (
    <img src={url} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
  ) : (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-base font-bold text-primary" aria-hidden="true">
      {name?.[0]?.toUpperCase() || "?"}
    </div>
  );

const ActionButton = ({ onClick, disabled, busy, busyLabel, className, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`flex-1 rounded-lg px-4 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${className}`}
  >
    {busy ? (
      <>
        <Loader2 className="mr-1 inline h-3 w-3 animate-spin" aria-hidden="true" />
        {busyLabel}
      </>
    ) : (
      children
    )}
  </button>
);

/**
 * One proposal, seen from the user's side: who it is with, what they give
 * and get, and what they can do next.
 */
const ProposalCard = ({ proposal, updating = false, messaging = false, error = "", onRequestChange, onViewDetails, onMessage, onOfferAgain }) => {
  const { id, status, otherPartyName, otherPartyAvatar, message } = proposal;
  const sides = proposal.sides || { give: proposal.requested, get: proposal.offered };
  const closed = status === "rejected" || status === "cancelled";
  const headingId = `proposal-${id}-heading`;

  return (
    <article
      aria-labelledby={headingId}
      className={`flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ${
        status === "accepted" ? "border-2 border-primary/40" : "border border-border/60"
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={otherPartyName} url={otherPartyAvatar} />
          <div className="min-w-0">
            <h2 id={headingId} className="truncate text-sm font-bold text-foreground">
              {otherPartyName}
            </h2>
            <p className="text-xs text-muted">{proposal.isSent ? "You sent this proposal" : "Sent to you"}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="mb-4 flex items-start justify-center gap-4 rounded-xl bg-surface px-4 py-4">
        <Item label="You give" item={sides.give} struck={closed} />
        <div className="mt-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-sm" aria-hidden="true">
          {closed ? <XCircle className="h-4 w-4 text-red-400" /> : <ArrowLeftRight className="h-4 w-4 text-primary" />}
        </div>
        <Item label="You get" item={sides.get} struck={closed} />
      </div>

      {message && <p className="mb-3 text-xs italic text-muted">"{message}"</p>}

      {error && (
        <p role="alert" className="mb-3 text-xs text-red-600">
          {error}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2">
        {proposal.canAcceptReject && (
          <>
            <ActionButton
              onClick={() => onRequestChange(proposal, "rejected")}
              disabled={updating}
              className="border border-red-200 font-medium text-red-600 hover:bg-red-50"
            >
              {STATUS_ACTIONS.rejected.button}
            </ActionButton>
            <ActionButton
              onClick={() => onRequestChange(proposal, "accepted")}
              disabled={updating}
              busy={updating}
              busyLabel="Saving…"
              className="bg-primary font-semibold text-white hover:opacity-90"
            >
              {STATUS_ACTIONS.accepted.button}
            </ActionButton>
          </>
        )}
        {proposal.canCancel && (
          <ActionButton
            onClick={() => onRequestChange(proposal, "cancelled")}
            disabled={updating}
            busy={updating}
            busyLabel="Cancelling…"
            className="border border-border font-medium text-foreground hover:bg-surface"
          >
            {getStatusAction(proposal, "cancelled").button}
          </ActionButton>
        )}
        {status === "accepted" && proposal.otherPartyId && (
          <ActionButton
            onClick={() => onMessage(proposal)}
            disabled={messaging}
            busy={messaging}
            busyLabel="Opening…"
            className="bg-foreground font-semibold text-white hover:opacity-80"
          >
            Message {otherPartyName}
          </ActionButton>
        )}
        {closed && proposal.isSent && proposal.targetListing?.id && (
          <ActionButton
            onClick={() => onOfferAgain(proposal)}
            className="border border-border font-medium text-foreground hover:bg-surface"
          >
            Make a new offer
          </ActionButton>
        )}
        <button
          type="button"
          onClick={() => onViewDetails(proposal)}
          className="w-full rounded-lg px-2 py-1.5 text-sm font-semibold text-primary hover:underline sm:w-auto"
        >
          View details
        </button>
      </div>
    </article>
  );
};

export default ProposalCard;
