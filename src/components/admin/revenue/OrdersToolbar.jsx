/** The status filter and page size above the orders table. */
const OrdersToolbar = ({ statusFilter, onStatusChange, limit, onLimitChange, onApply }) => (
  <div className="mb-4 flex flex-wrap items-center gap-3">
    <input
      type="text"
      value={statusFilter}
      onChange={(e) => onStatusChange(e.target.value)}
      placeholder="Filter by status"
      className="rounded-xl border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
    />

    <select
      value={limit}
      onChange={(e) => onLimitChange(Number(e.target.value))}
      className="rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none"
    >
      <option value={10}>10 per page</option>
      <option value={20}>20 per page</option>
      <option value={50}>50 per page</option>
    </select>

    <button
      type="button"
      onClick={onApply}
      className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
    >
      Apply
    </button>
  </div>
);

export default OrdersToolbar;
