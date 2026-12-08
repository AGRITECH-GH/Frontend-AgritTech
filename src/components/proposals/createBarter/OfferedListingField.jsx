import { describeListingStock, getListingId, getListingTitle } from "@/lib/barterOffer";
import FieldError from "./FieldError";
import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

export default function OfferedListingField({ listings, value, error, onChange }) {
  return (
    <div>
      <label htmlFor="barter-offered-listing" className={LABEL_CLASS}>
        Listing you are offering
      </label>
      <select id="barter-offered-listing" value={value} onChange={(e) => onChange(e.target.value)} className={INPUT_CLASS}>
        <option value="">Select one of your listings...</option>
        {listings.map((listing) => (
          <option key={getListingId(listing)} value={getListingId(listing)}>
            {getListingTitle(listing)} ({describeListingStock(listing)})
          </option>
        ))}
      </select>
      <FieldError message={error} />
    </div>
  );
}
