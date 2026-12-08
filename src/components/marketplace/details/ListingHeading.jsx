import { CheckCircle2, MapPin } from "lucide-react";
import { getAvailableStock, getListingTitle } from "@/lib/listingDetails";

/** Stock badge, title and location at the top of the product panel. */
const ListingHeading = ({ listing }) => (
  <div>
    {getAvailableStock(listing) > 0 && (
      <div className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 mb-2">
        <CheckCircle2 className="inline mr-1 h-3 w-3" aria-hidden="true" />
        In Stock
      </div>
    )}
    <h1 className="text-3xl font-bold text-foreground mt-3">
      {getListingTitle(listing, "Untitled")}
    </h1>
    <div className="flex items-center gap-1 text-sm text-muted mt-2">
      <MapPin className="h-4 w-4" aria-hidden="true" />
      {listing?.location || listing?.region || "Ghana"}
    </div>
  </div>
);

export default ListingHeading;
