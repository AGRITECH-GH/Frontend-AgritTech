/** What just happened: a change, or a proposal sent without its photos. */
export default function ProposalNotice({ notice, onDismiss }) {
  if (!notice) return null;
  const styles =
    notice.tone === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : "border-green-200 bg-green-50 text-green-800";
  return (
    <div role="status" className={`mb-6 flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${styles}`}>
      <p>{notice.message}</p>
      <button type="button" onClick={onDismiss} className="shrink-0 font-semibold hover:underline">
        Dismiss
      </button>
    </div>
  );
}
