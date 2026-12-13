import { Search, Calendar } from "lucide-react";

/** The overview's title, with the search, date range and report download beside it. */
const AdminOverviewHeader = ({
  searchQuery,
  onSearch,
  dateRange,
  onDateRangeChange,
  onGenerateReport,
}) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="pl-12 lg:pl-0">
      <h1 className="text-2xl font-bold text-foreground">
        Admin System Overview
      </h1>
      <p className="mt-0.5 text-sm text-muted">
        Real-time marketplace performance and oversight.
      </p>
    </div>

    <div className="flex shrink-0 flex-wrap items-center gap-3">
      <div className="flex items-center rounded-xl border border-border bg-white px-3 py-2 shadow-sm">
        <Search className="mr-2 h-4 w-4 shrink-0 text-muted" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search data..."
          aria-label="Search users or listings"
          className="w-32 bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none sm:w-44"
        />
      </div>

      <button
        type="button"
        onClick={onDateRangeChange}
        className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-surface"
      >
        <Calendar className="h-4 w-4 text-muted" />
        {dateRange}
      </button>

      <button
        type="button"
        onClick={onGenerateReport}
        className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        Generate Report
      </button>
    </div>
  </div>
);

export default AdminOverviewHeader;
