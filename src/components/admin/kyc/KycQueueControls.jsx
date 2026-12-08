import { KYC_QUEUES, REVIEWED_STATUS_FILTERS } from "@/lib/kycSubmissions";

/** Pending / history tabs, and the decision filter for the history. */
const KycQueueControls = ({ queue, onSelectQueue, reviewedStatus, onFilterReviewed }) => (
  <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
    <div className="inline-flex rounded-2xl border border-border/70 bg-white p-1 shadow-sm">
      {Object.entries(KYC_QUEUES).map(([key, value]) => (
        <button
          key={key}
          type="button"
          onClick={() => onSelectQueue(key)}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
            queue === key
              ? "bg-primary text-white"
              : "text-foreground hover:bg-surface"
          }`}
        >
          {value.label}
        </button>
      ))}
    </div>

    {queue === "reviewed" ? (
      <div className="flex flex-wrap items-center gap-2">
        {REVIEWED_STATUS_FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onFilterReviewed(option.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
              reviewedStatus === option.value
                ? "bg-foreground text-white"
                : "border border-border/70 bg-white text-muted hover:bg-surface"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    ) : null}
  </div>
);

export default KycQueueControls;
