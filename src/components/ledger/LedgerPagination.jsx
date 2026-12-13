import { ChevronLeft, ChevronRight } from "lucide-react";
import { describeShown, listPageButtons } from "@/lib/ledger";

const ARROW_CLASS =
  "flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted transition-colors hover:bg-surface disabled:opacity-40";

const PageButton = ({ page, isCurrent, onPageChange }) => (
  <button
    type="button"
    onClick={() => onPageChange(page)}
    aria-label={`Page ${page}`}
    aria-current={isCurrent ? "page" : undefined}
    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
      isCurrent ? "bg-primary text-white" : "border border-border text-foreground hover:bg-surface"
    }`}
  >
    {page}
  </button>
);

/** How many orders are shown, and the buttons to move between pages. */
const LedgerPagination = ({ shownCount, totalCount, currentPage, totalPages, onPageChange }) => {
  const { from, to } = describeShown(currentPage, shownCount, totalCount);

  return (
    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {from} - {to}
        </span>{" "}
        of <span className="font-semibold text-foreground">{totalCount}</span> transactions
      </p>

      {totalPages > 1 && (
        <nav aria-label="Ledger pages" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className={ARROW_CLASS}
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>

          {listPageButtons(currentPage, totalPages).map((page, i) =>
            page === "..." ? (
              <span key={`ellipsis-${i}`} aria-hidden="true" className="px-1 text-sm text-muted">
                ...
              </span>
            ) : (
              <PageButton key={page} page={page} isCurrent={page === currentPage} onPageChange={onPageChange} />
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className={ARROW_CLASS}
          >
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default LedgerPagination;
