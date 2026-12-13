import { getListingId } from "@/lib/barterOffer";
import ListingOption from "./ListingOption";
import ListingPickerSkeleton from "./ListingPickerSkeleton";
import LoadError from "./LoadError";
import { LABEL_CLASS, SECONDARY_BUTTON_CLASS, inputClass } from "./fieldStyles";

const NoListings = ({ searchTerm }) => (
  <p className="text-sm text-muted py-4 text-center">
    {searchTerm.trim()
      ? `No listings match “${searchTerm.trim()}”. Try another word.`
      : "No other farmers have listings up right now."}
  </p>
);

/** Step 1: find the listing to ask for. */
export default function ListingPicker({ listings, selectedListing, onChoose, onCancel }) {
  const selectedId = getListingId(selectedListing);

  return (
    <div className="mt-4 space-y-4">
      <div>
        <label htmlFor="barter-search" className={LABEL_CLASS}>
          Search for an item to barter for
        </label>
        <input
          id="barter-search"
          type="search"
          placeholder="Tomatoes, maize, yam…"
          value={listings.searchTerm}
          onChange={(e) => listings.setSearchTerm(e.target.value)}
          className={inputClass()}
        />
      </div>

      {listings.error ? (
        <LoadError message={listings.error} onRetry={listings.retry} />
      ) : listings.targetsLoading ? (
        <ListingPickerSkeleton />
      ) : listings.targetListings.length === 0 ? (
        <NoListings searchTerm={listings.searchTerm} />
      ) : (
        <div className="max-h-80 space-y-2 overflow-y-auto rounded-lg border border-border/40 p-3">
          {listings.targetListings.map((listing) => (
            <ListingOption
              key={getListingId(listing)}
              listing={listing}
              selected={Boolean(selectedId) && getListingId(listing) === selectedId}
              onChoose={onChoose}
            />
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON_CLASS}>
          Cancel
        </button>
      </div>
    </div>
  );
}
