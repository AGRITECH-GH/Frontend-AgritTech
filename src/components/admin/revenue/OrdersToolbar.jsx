import { ORDER_PAGE_SIZES, ORDER_STATUS_FILTERS } from "@/lib/adminOrders";

const FIELD = "flex flex-col gap-1 text-xs font-medium text-muted";
const SELECT =
  "rounded-xl border border-border bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

/** The status filter and page size above the orders table; both apply at once. */
const OrdersToolbar = ({
  statusFilter,
  onStatusChange,
  limit,
  onLimitChange,
}) => (
  <div className="mb-4 flex flex-wrap items-end gap-3">
    <label className={FIELD}>
      Status
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className={SELECT}
      >
        {ORDER_STATUS_FILTERS.map((filter) => (
          <option key={filter.value} value={filter.value}>
            {filter.label}
          </option>
        ))}
      </select>
    </label>

    <label className={FIELD}>
      Per page
      <select
        value={limit}
        onChange={(e) => onLimitChange(Number(e.target.value))}
        className={SELECT}
      >
        {ORDER_PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  </div>
);

export default OrdersToolbar;
