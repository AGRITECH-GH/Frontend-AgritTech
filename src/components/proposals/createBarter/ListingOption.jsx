import { describeListingDetails, getListingTitle } from "@/lib/barterOffer";

export default function ListingOption({ listing, selected, onChoose }) {
  return (
    <button
      type="button"
      onClick={() => onChoose(listing)}
      aria-pressed={selected}
      className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
        selected ? "border-primary bg-primary/10" : "border-transparent hover:bg-surface"
      }`}
    >
      <p className="text-sm font-medium text-foreground">{getListingTitle(listing)}</p>
      <p className="text-xs text-muted mt-0.5">{describeListingDetails(listing)}</p>
    </button>
  );
}
