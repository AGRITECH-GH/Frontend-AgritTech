import { formatUnit } from "@/lib/marketplaceListings";
import OfferField from "./OfferField";
import { inputClass } from "./fieldStyles";

/** An amount of one listing, with its unit. */
export default function QuantityField({ id, label, hint, listing, value, error, onChange }) {
  const unit = formatUnit(listing?.unit);

  return (
    <OfferField id={id} label={label} hint={hint} error={error}>
      {(fieldProps) => (
        <div className="relative">
          <input
            {...fieldProps}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputClass(Boolean(error))} ${unit ? "pr-16" : ""}`}
          />
          {unit && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
              {unit}
            </span>
          )}
        </div>
      )}
    </OfferField>
  );
}
