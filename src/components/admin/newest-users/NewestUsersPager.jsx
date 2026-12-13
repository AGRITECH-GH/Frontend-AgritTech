const PAGE_BUTTON =
  "rounded-lg border border-border px-4 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

/** Which users these are of how many, and Previous/Next past one page. */
const NewestUsersPager = ({ pagination, count, onPrevious, onNext }) => {
  const first = (pagination.page - 1) * pagination.limit + 1;
  const last = first + count - 1;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted">
        Showing {first}–{last} of {pagination.total.toLocaleString("en-US")}{" "}
        users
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
};

export default NewestUsersPager;
