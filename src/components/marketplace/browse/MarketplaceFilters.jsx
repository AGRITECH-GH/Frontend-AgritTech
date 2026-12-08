import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeCategoryOption, flattenCategories, getCategoryId } from "@/lib/categories";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import { countActiveFilters } from "@/lib/marketplaceListings";

const FIELD_CLASS =
  "w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1";

const FieldLabel = ({ children }) => (
  <span className="mb-1 block text-xs font-medium text-muted">
    {children}
  </span>
);

const PriceInput = ({ label, value, invalid, onChange }) => (
  <label className="block">
    <FieldLabel>{label}</FieldLabel>
    <input
      type="number"
      min="0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={invalid}
      aria-describedby={invalid ? "marketplace-price-error" : undefined}
      className={`${FIELD_CLASS} ${invalid ? "border-red-400" : "border-border"}`}
    />
  </label>
);

/**
 * The filter panel: category, region and price range, applied together.
 * Below the large breakpoint it folds behind a button so results come first.
 */
export default function MarketplaceFilters({ draft, applied, priceError, categories, onChange, onApply, onReset }) {
  const [open, setOpen] = useState(false);
  const activeCount = countActiveFilters(applied);
  const label = activeCount ? `Filters (${activeCount})` : "Filters";

  return (
    <aside aria-label="Filters" className="h-fit rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between lg:mb-4">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="marketplace-filter-fields"
          className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-foreground lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {label}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        <h2 className="hidden text-sm font-semibold uppercase tracking-wide text-foreground lg:block">
          {label}
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-primary hover:underline"
        >
          Reset
        </button>
      </div>

      <div id="marketplace-filter-fields" className={`mt-4 space-y-3 lg:mt-0 lg:block ${open ? "block" : "hidden"}`}>
        <label className="block">
          <FieldLabel>Category</FieldLabel>
          <select
            value={draft.category}
            onChange={(event) => onChange("category", event.target.value)}
            className={`${FIELD_CLASS} border-border`}
          >
            <option value="">All categories</option>
            {flattenCategories(categories).map((entry, idx) => (
              <option
                key={getCategoryId(entry.category) || idx}
                value={getCategoryId(entry.category)}
              >
                {describeCategoryOption(entry)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <FieldLabel>Region</FieldLabel>
          <select
            value={draft.region}
            onChange={(event) => onChange("region", event.target.value)}
            className={`${FIELD_CLASS} border-border`}
          >
            <option value="">All regions</option>
            {GHANA_REGIONS.map((regionOption) => (
              <option key={regionOption} value={regionOption}>
                {regionOption}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <PriceInput
            label="Min (GH₵)"
            value={draft.minPrice}
            invalid={Boolean(priceError)}
            onChange={(value) => onChange("minPrice", value)}
          />
          <PriceInput
            label="Max (GH₵)"
            value={draft.maxPrice}
            invalid={Boolean(priceError)}
            onChange={(value) => onChange("maxPrice", value)}
          />
        </div>
        {priceError && (
          <p id="marketplace-price-error" role="alert" className="text-xs text-red-600">
            {priceError}
          </p>
        )}

        <Button
          type="button"
          className="w-full"
          onClick={() => {
            onApply();
            setOpen(false);
          }}
        >
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Apply Filters
        </Button>
      </div>
    </aside>
  );
}
