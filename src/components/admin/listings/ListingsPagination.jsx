import { ChevronLeft, ChevronRight } from "lucide-react";

const buttonClassName =
  "rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60";

export default function ListingsPagination({ pagination, onPrevious, onNext }) {
  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        Showing page {pagination.page} of {pagination.totalPages}. Total listings: {pagination.total}.
      </p>

      <div className="flex items-center gap-2">
        <button type="button" onClick={onPrevious} disabled={pagination.page <= 1} className={buttonClassName}>
          <span className="inline-flex items-center gap-1">
            <ChevronLeft className="h-4 w-4" />
            Previous
          </span>
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={pagination.page >= pagination.totalPages}
          className={buttonClassName}
        >
          <span className="inline-flex items-center gap-1">
            Next
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </div>
  );
}
