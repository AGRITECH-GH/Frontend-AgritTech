/** No listings: either none are active, or none match the filters. */
export default function NoListings({ filtered, onClear }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-white px-4 py-10 text-center shadow-sm">
      {filtered ? (
        <>
          <p className="font-medium text-foreground">No active listings match these filters.</p>
          <button type="button" onClick={onClear} className="mt-3 text-sm font-semibold text-primary hover:underline">
            Clear filters
          </button>
        </>
      ) : (
        <p className="text-muted">There are no active listings right now.</p>
      )}
    </div>
  );
}
