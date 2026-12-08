import { Filter, Search } from "lucide-react";
import { LISTING_TYPES, PAGE_SIZES } from "@/lib/adminListings";

const fieldClassName =
  "rounded-xl border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:outline-none";
const selectClassName =
  "rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none";

export default function ListingFilters({ filters, setFilter, limit, changePageSize, onApply, onClear }) {
  const bind = (field) => ({
    value: filters[field],
    onChange: (e) => setFilter(field, e.target.value),
  });

  return (
    <div className="mb-6 rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center rounded-xl border border-border px-3 py-2">
          <Search className="mr-2 h-4 w-4 text-muted" />
          <input
            type="search"
            {...bind("search")}
            placeholder="Search by title"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
          />
        </div>

        <input type="text" {...bind("category")} placeholder="Category ID" className={fieldClassName} />

        <select {...bind("listingType")} className={selectClassName}>
          <option value="">All Listing Types</option>
          {LISTING_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <input type="text" {...bind("location")} placeholder="Location" className={fieldClassName} />

        <input type="number" min="0" {...bind("minPrice")} placeholder="Min price" className={fieldClassName} />

        <input type="number" min="0" {...bind("maxPrice")} placeholder="Max price" className={fieldClassName} />

        <select
          value={limit}
          onChange={(e) => changePageSize(Number(e.target.value))}
          className={selectClassName}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size} per page
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Filter className="h-4 w-4" />
            Apply
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
