import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";

/** Page title with the farmer search and the refresh button. */
const KycPageHeader = ({ onSearch, onRefresh, refreshDisabled, refreshing }) => {
  const [search, setSearch] = useState("");

  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="pl-12 lg:pl-0">
        <h1 className="text-2xl font-bold text-foreground">
          KYC Review Queue
        </h1>
        <p className="mt-1 text-sm text-muted">
          Review pending submissions, revisit past KYC decisions, and resend
          notification emails when needed.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex items-center rounded-xl border border-border bg-white px-3 py-2 shadow-sm">
          <Search className="mr-2 h-4 w-4 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                onSearch(search);
              }
            }}
            placeholder="Search farmer by name or email"
            className="w-full min-w-64 bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onSearch(search)}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Search
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshDisabled}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-surface disabled:cursor-not-allowed disabled:opacity-70"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>
    </div>
  );
};

export default KycPageHeader;
