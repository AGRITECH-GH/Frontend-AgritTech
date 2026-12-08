/** Shown when there are no listings to show: none match, or none exist yet. */
export default function NoMatchingListings({ filtered, onClear }) {
  if (!filtered) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-12 text-center">
        <p className="text-base font-medium text-foreground">
          No products are listed right now.
        </p>
        <p className="mt-1 text-sm text-muted">
          Farmers add new produce often. Check back soon.
        </p>
      </div>
    );
  }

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
