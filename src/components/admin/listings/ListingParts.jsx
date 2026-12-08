import { Link } from "react-router-dom";
import { describeListingType, getSellerUsersPath } from "@/lib/adminListings";

export function ListingThumbnail({ listing }) {
  return listing.imageUrl ? (
    <img src={listing.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
  ) : (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-lg" aria-hidden="true">
      📦
    </div>
  );
}

/** The listing's title, linked to its marketplace page when it has one. */
export function ListingTitle({ listing }) {
  if (!listing.path) return <span className="font-medium text-foreground">{listing.title}</span>;
  return (
    <Link to={listing.path} className="font-medium text-foreground hover:text-primary hover:underline">
      {listing.title}
    </Link>
  );
}

export function ListingSeller({ listing }) {
  return (
    <>
      <Link to={getSellerUsersPath(listing)} className="font-medium text-primary hover:underline">
        {listing.listedBy.name}
      </Link>
      {listing.listedBy.email ? <p className="text-xs text-muted">{listing.listedBy.email}</p> : null}
    </>
  );
}

export function ListingTypeBadge({ listing }) {
  return (
    <span className="whitespace-nowrap rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
      {describeListingType(listing.listingType)}
    </span>
  );
}
