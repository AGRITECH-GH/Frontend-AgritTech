import { Link } from "react-router-dom";
import { getSellerUsersPath } from "@/lib/adminListings";

export default function ListingRow({ listing }) {
  return (
    <tr className="border-b border-border/50 hover:bg-surface/30">
      <td className="px-4 py-3">
        {listing.imageUrl ? (
          <img src={listing.imageUrl} alt={listing.title} className="h-10 w-10 rounded-lg object-cover" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-lg">
            📦
          </div>
        )}
      </td>
      <td className="px-4 py-3 font-medium text-foreground">{listing.title}</td>
      <td className="px-4 py-3 text-foreground/80">
        <Link to={getSellerUsersPath(listing)} className="font-medium text-primary hover:underline">
          {listing.listedBy.name}
        </Link>
        {listing.listedBy.email ? <p className="text-xs text-muted">{listing.listedBy.email}</p> : null}
      </td>
      <td className="px-4 py-3 text-foreground/80">{listing.category}</td>
      <td className="px-4 py-3">
        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
          {listing.listingType}
        </span>
      </td>
      <td className="px-4 py-3 text-foreground/80">{listing.location}</td>
      <td className="px-4 py-3 text-foreground">
        ₵{listing.pricePerUnit.toFixed(2)} / {listing.unit}
      </td>
      <td className="px-4 py-3 text-foreground/80">
        {listing.quantityAvailable} {listing.unit}
      </td>
    </tr>
  );
}
