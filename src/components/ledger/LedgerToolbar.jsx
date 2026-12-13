import { useId } from "react";
import { Search, X } from "lucide-react";
import { STATUS_FILTERS } from "@/lib/ledger";

const CONTROL =
  "rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

const LabelledControl = ({ label, children }) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      {children(id)}
    </div>
  );
};

/** Search, dates and status above the ledger table. */
const LedgerToolbar = ({ filters, onSearch, onDateChange, onStatusChange, isFiltering, onClear }) => (
  <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
    <LabelledControl label="Search orders">
      {(id) => (
        <div className="flex items-center rounded-xl border border-border bg-surface px-3 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <Search aria-hidden="true" className="mr-2 h-4 w-4 shrink-0 text-muted" />
          <input
            id={id}
            type="search"
            value={filters.query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Item or order number"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none lg:w-56"
          />
        </div>
      )}
    </LabelledControl>

    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
      <LabelledControl label="From">
        {(id) => (
          <input
            id={id}
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => onDateChange("from", e.target.value)}
            className={CONTROL}
          />
        )}
      </LabelledControl>
      <LabelledControl label="To">
        {(id) => (
          <input
            id={id}
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => onDateChange("to", e.target.value)}
            className={CONTROL}
          />
        )}
      </LabelledControl>
      <LabelledControl label="Status">
        {(id) => (
          <select id={id} value={filters.status} onChange={(e) => onStatusChange(e.target.value)} className={CONTROL}>
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        )}
      </LabelledControl>
      {isFiltering && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center justify-center gap-1.5 self-end rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-surface"
        >
          <X aria-hidden="true" className="h-4 w-4 text-muted" />
          Clear filters
        </button>
      )}
    </div>
  </div>
);

export default LedgerToolbar;
