/** Shown when no listing matches the filters. */
export default function NoMatchingListings({ onClear }) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
      <p className="text-base font-medium text-foreground">
        No products match your filters.
      </p>
      <p className="mt-1 text-sm text-muted">
        Try widening your price range or clearing filters.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-4 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground"
      >
        Clear filters
      </button>
    </div>
  );
}
