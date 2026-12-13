import { Link } from "react-router-dom";
import { describeListingStock, getListingId, getListingTitle } from "@/lib/barterOffer";
import OfferField from "./OfferField";
import { inputClass } from "./fieldStyles";

const NoListingsToOffer = () => (
  <div className="rounded-lg border border-border bg-surface p-3 text-sm text-foreground">
    You have no active listings to offer.{" "}
    <Link to="/farmer/inventory/add-product" className="font-semibold text-primary underline-offset-2 hover:underline">
      Add a listing
    </Link>{" "}
    first, then come back to make your offer.
  </div>
);

export default function OfferedListingField({ id, listings, loading, value, error, onChange }) {
  if (!loading && listings.length === 0) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Listing you are offering</p>
        <NoListingsToOffer />
      </div>
    );
  }

  return (
    <OfferField id={id} label="Listing you are offering" error={error}>
      {(fieldProps) => (
        <select
          {...fieldProps}
          value={value}
          disabled={loading}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass(Boolean(error))}
        >
          <option value="">{loading ? "Loading your listings…" : "Choose one of your listings"}</option>
          {listings.map((listing) => (
            <option key={getListingId(listing)} value={getListingId(listing)}>
              {getListingTitle(listing)} ({describeListingStock(listing)})
            </option>
          ))}
        </select>
      )}
    </OfferField>
  );
}
