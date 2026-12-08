import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCategoryId } from "@/lib/categories";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";

const FIELD_CLASS =
  "w-full rounded-xl border border-border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1";

const FieldLabel = ({ children }) => (
  <span className="mb-1 block text-xs font-medium text-muted">
    {children}
  </span>
);

const PriceInput = ({ label, value, onChange }) => (
  <label className="block">
    <FieldLabel>{label}</FieldLabel>
    <input
      type="number"
      min="0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={FIELD_CLASS}
    />
  </label>
);

/** The sidebar: category, region and price range, applied together. */
export default function MarketplaceFilters({ draft, categories, onChange, onApply, onReset }) {
  return (
    <aside className="h-fit rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-primary hover:underline"
        >
          Reset
        </button>
      </div>

      <div className="space-y-3">
        <label className="block">
          <FieldLabel>Category</FieldLabel>
          <select
            value={draft.category}
            onChange={(event) => onChange("category", event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="">All categories</option>
            {categories.map((item, idx) => (
              <option
                key={getCategoryId(item) || idx}
                value={getCategoryId(item)}
              >
                {item?.name || "Unknown"}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <FieldLabel>Region</FieldLabel>
          <select
            value={draft.region}
            onChange={(event) => onChange("region", event.target.value)}
            className={FIELD_CLASS}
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
          <PriceInput label="Min (GH₵)" value={draft.minPrice} onChange={(value) => onChange("minPrice", value)} />
          <PriceInput label="Max (GH₵)" value={draft.maxPrice} onChange={(value) => onChange("maxPrice", value)} />
        </div>

        <Button type="button" className="w-full" onClick={onApply}>
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Apply Filters
        </Button>
      </div>
    </aside>
  );
}
