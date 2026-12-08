import { getListingId, searchListingsByTitle } from "@/lib/barterOffer";
import ListingOption from "./ListingOption";
import ListingPickerSkeleton from "./ListingPickerSkeleton";
import { INPUT_CLASS, LABEL_CLASS, SECONDARY_BUTTON_CLASS } from "./fieldStyles";

/** Step 1: find the listing to ask for. */
export default function ListingPicker({ listings, loading, searchTerm, onSearch, selectedListing, onChoose, onCancel }) {
  const matches = searchListingsByTitle(listings, searchTerm);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="barter-search" className={LABEL_CLASS}>
          Search for an item to barter for
        </label>
        <input
          id="barter-search"
          type="text"
          placeholder="Search listings…"
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      {loading ? (
        <ListingPickerSkeleton />
      ) : matches.length === 0 ? (
        <p className="text-sm text-muted py-4 text-center">
          {searchTerm ? "No listings found." : "No listings available."}
        </p>
      ) : (
        <div className="max-h-80 space-y-2 overflow-y-auto rounded-lg border border-border/40 p-3">
          {matches.map((listing) => (
            <ListingOption
              key={getListingId(listing)}
              listing={listing}
              selected={selectedListing?.id === listing.id}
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
