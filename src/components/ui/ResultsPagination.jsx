const PAGER_BUTTON =
  "rounded-lg border border-border px-3 py-1.5 text-foreground disabled:cursor-not-allowed disabled:opacity-50";

/** "Page X of Y" with Previous and Next. */
export default function ResultsPagination({ pagination, disabled, onPrevious, onNext }) {
  return (
    <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4 text-sm">
      <p className="text-muted">
        Page {pagination.page} of {pagination.totalPages}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={disabled || pagination.page <= 1}
          className={PAGER_BUTTON}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={disabled || pagination.page >= pagination.totalPages}
          className={PAGER_BUTTON}
        >
          Next
        </button>
      </div>
    </div>
  );
}
