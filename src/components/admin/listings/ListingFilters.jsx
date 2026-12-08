import { Search } from "lucide-react";
import { describeCategoryOption, flattenCategories, getCategoryId } from "@/lib/categories";
import { LISTING_TYPE_OPTIONS, PAGE_SIZES } from "@/lib/adminListings";

const FIELD_CLASS =
  "w-full rounded-xl border px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
const PRICE_ERROR_ID = "admin-listings-price-error";

const Field = ({ label, children, className = "" }) => (
  <label className={`block ${className}`}>
    <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
    {children}
  </label>
);

const PriceField = ({ label, value, invalid, onChange }) => (
  <Field label={label}>
    <input
      type="number"
      min="0"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={invalid}
      aria-describedby={invalid ? PRICE_ERROR_ID : undefined}
      className={`${FIELD_CLASS} ${invalid ? "border-red-400" : "border-border"}`}
    />
  </Field>
);

/** Search, category, type, location and price. Each applies as it changes. */
export default function ListingFilters({
  filters,
  setFilter,
  priceProblem,
  categories,
  filtered,
  onClear,
  limit,
  changePageSize,
}) {
  return (
    <section aria-label="Filter listings" className="mb-6 rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Field label="Search" className="col-span-2">
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              placeholder="Title, description or seller"
              className={`${FIELD_CLASS} border-border pl-9 placeholder:text-muted/60`}
            />
          </span>
        </Field>

        <Field label="Category" className="col-span-2 sm:col-span-1">
          <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)} className={`${FIELD_CLASS} border-border`}>
            <option value="">All categories</option>
            {flattenCategories(categories).map((entry, index) => (
              <option key={getCategoryId(entry.category) || index} value={getCategoryId(entry.category)}>
                {describeCategoryOption(entry)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Type">
          <select value={filters.listingType} onChange={(e) => setFilter("listingType", e.target.value)} className={`${FIELD_CLASS} border-border`}>
            <option value="">All types</option>
            {LISTING_TYPE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Location">
          <input
            type="text"
            value={filters.location}
            onChange={(e) => setFilter("location", e.target.value)}
            placeholder="Town or region"
            className={`${FIELD_CLASS} border-border placeholder:text-muted/60`}
          />
        </Field>

        <PriceField
          label="Min price (GH₵)"
          value={filters.minPrice}
          invalid={Boolean(priceProblem)}
          onChange={(value) => setFilter("minPrice", value)}
        />
        <PriceField
          label="Max price (GH₵)"
          value={filters.maxPrice}
          invalid={Boolean(priceProblem)}
          onChange={(value) => setFilter("maxPrice", value)}
        />

        <Field label="Per page">
          <select value={limit} onChange={(e) => changePageSize(Number(e.target.value))} className={`${FIELD_CLASS} border-border`}>
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p id={PRICE_ERROR_ID} role="alert" className="text-xs text-red-600">
          {priceProblem ? `${priceProblem}. The price filter is ignored until it's fixed.` : ""}
        </p>
        <button
          type="button"
          onClick={onClear}
          disabled={!filtered}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear filters
        </button>
      </div>
    </section>
  );
}
