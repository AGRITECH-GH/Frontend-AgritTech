const PAGE_BUTTON =
  "rounded-lg border border-border px-3 py-1 text-foreground disabled:cursor-not-allowed disabled:opacity-60";

/** Which page this is, how many orders there are, and, past one page, the way to the others. */
const OrdersPager = ({ pagination, onPrevious, onNext }) => (
  <div className="mt-3 flex items-center justify-between text-xs text-muted">
    <p>
      Page {pagination.page} of {pagination.totalPages} • Total{" "}
      {pagination.total}
    </p>
    {pagination.totalPages > 1 && (
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={pagination.page <= 1}
          className={PAGE_BUTTON}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={pagination.page >= pagination.totalPages}
          className={PAGE_BUTTON}
        >
          Next
        </button>
      </div>
    )}
  </div>
);

export default OrdersPager;
