import { ChevronLeft, ChevronRight } from "lucide-react";
import { getVisiblePageNumbers } from "@/lib/pagination";

const InventoryPagination = ({ currentPage, totalPages, pageSize, shownCount, totalCount, onPageChange }) => {
  const pageNumbers = getVisiblePageNumbers(currentPage, totalPages);
  const firstShown = shownCount > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const lastShown = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        Showing{" "}
        {firstShown} to{" "}
        {lastShown} of{" "}
        {totalCount} products
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="rounded p-2 text-muted transition disabled:opacity-50 hover:bg-surface"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageNumbers.map((pageNum, idx) => {
          const previous = pageNumbers[idx - 1];
          return (
            <span key={pageNum} className="flex items-center gap-2">
              {previous && pageNum - previous > 1 && (
                <span className="text-muted select-none">…</span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`h-8 w-8 rounded text-xs font-medium transition ${
                  currentPage === pageNum ? "bg-primary text-white" : "text-muted hover:bg-surface"
                }`}
              >
                {pageNum}
              </button>
            </span>
          );
        })}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="rounded p-2 text-muted transition disabled:opacity-50 hover:bg-surface"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default InventoryPagination;
