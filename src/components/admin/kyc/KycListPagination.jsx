const BUTTON_CLASS =
  "rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50";

/** Previous / next controls under the queue list, shown when there is more than one page. */
const KycListPagination = ({ page, totalPages, total, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="KYC list pages"
      className="flex items-center justify-between gap-3 border-t border-border/60 px-4 py-3"
    >
      <p className="text-xs text-muted">
        Page {page} of {totalPages} · {total} farmers
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={BUTTON_CLASS}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={BUTTON_CLASS}
        >
          Next
        </button>
      </div>
    </nav>
  );
};

export default KycListPagination;
