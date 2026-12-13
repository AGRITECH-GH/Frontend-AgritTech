import { Search, Calendar, SlidersHorizontal } from "lucide-react";

const DateRangePicker = ({ dateRange, onDateChange, label }) => (
  <div className="relative flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground">
    <Calendar className="mr-1 h-4 w-4 shrink-0 text-muted" />
    <span className="whitespace-nowrap">{label}</span>
    {/* The date inputs sit invisibly over the label */}
    <div className="absolute inset-0 flex overflow-hidden rounded-xl opacity-0">
      <input
        type="date"
        value={dateRange.from}
        onChange={(e) => onDateChange("from", e.target.value)}
        aria-label="Start date"
        className="w-1/2 cursor-pointer"
      />
      <input
        type="date"
        value={dateRange.to}
        onChange={(e) => onDateChange("to", e.target.value)}
        aria-label="End date"
        className="w-1/2 cursor-pointer"
      />
    </div>
  </div>
);

/** Search box, date range and filters above the ledger table. */
const LedgerToolbar = ({ searchQuery, onSearch, dateRange, onDateChange, formattedDateRange }) => (
  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-center rounded-xl border border-border bg-surface px-3 py-2.5">
      <Search className="mr-2 h-4 w-4 shrink-0 text-muted" />
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search by item or transaction ID..."
        aria-label="Search transactions"
        className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none sm:w-72"
      />
    </div>

    <div className="flex items-center gap-2">
      <DateRangePicker dateRange={dateRange} onDateChange={onDateChange} label={formattedDateRange} />
      <button
        type="button"
        className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-white"
      >
        <SlidersHorizontal className="h-4 w-4 text-muted" />
        Filters
      </button>
    </div>
  </div>
);

export default LedgerToolbar;
