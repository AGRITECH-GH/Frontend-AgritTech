import { describeAdminListingPrice, describeAvailable } from "@/lib/adminListings";
import { ListingSeller, ListingThumbnail, ListingTitle, ListingTypeBadge } from "./ListingParts";

export default function ListingRow({ listing }) {
  return (
    <tr className="border-b border-border/50 last:border-0 hover:bg-surface/30">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <ListingThumbnail listing={listing} />
          <div className="min-w-0">
            <ListingTitle listing={listing} />
            <p className="text-xs text-muted">{listing.category}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-foreground/80">
        <ListingSeller listing={listing} />
      </td>
      <td className="px-4 py-3">
        <ListingTypeBadge listing={listing} />
      </td>
      <td className="px-4 py-3 text-foreground/80">{listing.location}</td>
      <td className="whitespace-nowrap px-4 py-3 text-foreground">{describeAdminListingPrice(listing)}</td>
      <td className="whitespace-nowrap px-4 py-3 text-foreground/80">{describeAvailable(listing)}</td>
    </tr>
  );
}
