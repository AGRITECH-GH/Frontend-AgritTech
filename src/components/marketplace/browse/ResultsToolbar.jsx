import { SORT_OPTIONS } from "@/lib/marketplaceListings";

/** The result count and the sort order. */
export default function ResultsToolbar({ total, sortBy, onSortChange }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">
        {total} result{total === 1 ? "" : "s"}
      </p>
      <label className="flex items-center gap-2 text-sm text-muted">
        Sort by
        <select
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
          className="rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1"
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
