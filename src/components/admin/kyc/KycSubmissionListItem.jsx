import {
  describeEmailDeliveryState,
  formatDateTime,
  getEmailDeliveryActionLabel,
  getEmailDeliveryState,
  getStatusBadgeClass,
  getStatusLabel,
} from "@/lib/kycSubmissions";

/** One farmer in the queue list; decided ones also show their stored email result. */
const KycSubmissionListItem = ({ submission, isSelected, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(submission.id)}
    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
      isSelected
        ? "border-primary/40 bg-primary/5"
        : "border-border/60 bg-white hover:bg-surface"
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-foreground">
          {submission.fullName}
        </p>
        <p className="mt-1 text-xs text-muted">
          {submission.email}
        </p>
      </div>
      <span
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${getStatusBadgeClass(
          submission.kycStatus,
        )}`}
      >
        {getStatusLabel(submission.kycStatus)}
      </span>
    </div>

    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted">
      <span>Region: {submission.region}</span>
      <span>Phone: {submission.phoneNumber}</span>
    </div>

    <p className="mt-3 text-xs text-muted">
      Submitted {formatDateTime(submission.kycSubmittedAt)}
    </p>

    {submission.kycStatus !== "PENDING" ? (
      <div className="mt-3 space-y-2">
        <div
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${getStatusBadgeClass(
            submission.kycStatus,
          )}`}
        >
          {getStatusLabel(submission.kycStatus)}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <span>Email: {getEmailDeliveryActionLabel(submission.kycEmailLastAction)}</span>
          <span>
            {describeEmailDeliveryState(getEmailDeliveryState(submission))}
          </span>
          {submission.kycEmailLastSentAt ? (
            <span>
              {formatDateTime(submission.kycEmailLastSentAt)}
            </span>
          ) : null}
        </div>
      </div>
    ) : null}
  </button>
);

export default KycSubmissionListItem;
