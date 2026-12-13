import { describeListingStock, getListingTitle } from "@/lib/barterOffer";
import { formatUnit } from "@/lib/marketplaceListings";
import OfferField from "./OfferField";
import { inputClass } from "./fieldStyles";

/** How much of the offered listing; the unit and stock follow the listing chosen. */
export default function QuantityField({ id, offeredListing, value, error, onChange }) {
  const unit = formatUnit(offeredListing?.unit);
  const hint = offeredListing
    ? `You have ${describeListingStock(offeredListing)} of ${getListingTitle(offeredListing)}.`
    : "Choose a listing first to see how much you have.";

  return (
    <OfferField id={id} label="Offered quantity" hint={hint} error={error}>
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
