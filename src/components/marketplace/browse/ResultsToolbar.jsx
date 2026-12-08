import { X } from "lucide-react";
import { getSortOptions } from "@/lib/marketplaceListings";

/** The result count (null hides it), the active search (removable) and the sort order. */
export default function ResultsToolbar({ total, totalPages, search, onClearSearch, sortBy, onSortChange }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {total !== null && (
            <>
              {total} result{total === 1 ? "" : "s"}
              {search && <span className="sr-only"> for {search}</span>}
            </>
          )}
        </p>
        {search && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f0f5e7] py-1 pl-3 pr-1 text-xs font-medium text-[#375d2a]">
            <span aria-hidden="true">Results for &ldquo;{search}&rdquo;</span>
            <button
              type="button"
              onClick={onClearSearch}
              aria-label={`Clear search for ${search}`}
              className="rounded-full p-1 hover:bg-[#e2ecd3]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        Sort by
        <select
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
          className="rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1"
        >
          {getSortOptions(totalPages).map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
