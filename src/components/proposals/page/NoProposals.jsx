export default function NoProposals({ onCreate }) {
  return (
    <div className="mb-8 rounded-2xl border border-border/60 bg-surface p-12 text-center">
      <p className="text-sm text-muted">No barter proposals yet.</p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        Create Your First Offer
      </button>
    </div>
  );
}
