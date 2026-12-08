import { describeAdminListingPrice, describeAvailable } from "@/lib/adminListings";
import { ListingSeller, ListingThumbnail, ListingTitle, ListingTypeBadge } from "./ListingParts";

const Detail = ({ term, children }) => (
  <div>
    <dt className="text-xs text-muted">{term}</dt>
    <dd className="text-sm text-foreground">{children}</dd>
  </div>
);

/** One listing on screens too narrow for the table. */
export default function ListingCard({ listing }) {
  return (
    <li className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <ListingThumbnail listing={listing} />
        <div className="min-w-0 flex-1">
          <ListingTitle listing={listing} />
          <p className="text-xs text-muted">{listing.category}</p>
        </div>
        <ListingTypeBadge listing={listing} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3">
        <Detail term="Seller">
          <ListingSeller listing={listing} />
        </Detail>
        <Detail term="Location">{listing.location}</Detail>
        <Detail term="Price">{describeAdminListingPrice(listing)}</Detail>
        <Detail term="Available">{describeAvailable(listing)}</Detail>
      </dl>
    </li>
  );
}
