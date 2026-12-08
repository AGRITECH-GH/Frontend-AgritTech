const TONE_CLASSES = {
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  success: "border-green-200 bg-green-50 text-green-900",
  danger: "border-red-200 bg-red-50 text-red-900",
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

/** Whole-queue totals; they do not change with search, filter or page. */
const KycSummary = ({ counts }) => (
  <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
    <SummaryCard label="Pending reviews" value={counts.pending} tone="warning" />
    <SummaryCard label="Submitted today" value={counts.submittedToday} />
    <SummaryCard label="Approved" value={counts.approved} tone="success" />
    <SummaryCard label="Rejected" value={counts.rejected} tone="danger" />
  </div>
);

export default KycSummary;
