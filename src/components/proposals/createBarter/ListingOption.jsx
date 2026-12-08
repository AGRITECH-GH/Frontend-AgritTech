import { getListingStock, getListingTitle, getListingUnit } from "@/lib/barterOffer";

export default function ListingOption({ listing, selected, onChoose }) {
  return (
    <button
      type="button"
      onClick={() => onChoose(listing)}
      className={`w-full rounded-lg px-4 py-3 text-left transition-colors ${
        selected ? "border border-primary bg-primary/10" : "hover:bg-surface"
      }`}
    >
      <p className="text-sm font-medium text-foreground">{getListingTitle(listing)}</p>
      <p className="text-xs text-muted mt-0.5">
        {listing.location || "Unknown location"} •{" "}
        {getListingStock(listing)} {getListingUnit(listing)}
      </p>
    </button>
  );
}
