const TONE_CLASSES = {
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  success: "border-green-200 bg-green-50 text-green-900",
  default: "border-border/60 bg-white text-foreground",
};

const SummaryCard = ({ label, value, tone = "default" }) => (
  <div className={`rounded-2xl border p-4 shadow-sm ${TONE_CLASSES[tone]}`}>
    <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
      {label}
    </p>
    <p className="mt-2 text-2xl font-semibold">{value}</p>
  </div>
);

/** Counts for the queue on screen. */
const KycSummary = ({ queue, listedCount, submittedTodayCount, total }) => (
  <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
    <SummaryCard
      label={queue === "pending" ? "Pending reviews" : "Reviewed cases"}
      value={listedCount}
      tone={queue === "pending" ? "warning" : "success"}
    />
    <SummaryCard label="Submitted today" value={submittedTodayCount} />
    <SummaryCard label="Queue total" value={total} tone="success" />
  </div>
);

export default KycSummary;
