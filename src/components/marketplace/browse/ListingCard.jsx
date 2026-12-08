import { Link } from "react-router-dom";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { formatListingPrice, getListingId, getListingLocation, getListingTitle } from "@/lib/listingDetails";
import { getSortablePrice } from "@/lib/marketplaceListings";

/** One listing in the grid: photo, title, place, price and order terms. */
export default function ListingCard({ listing }) {
  const imageUrl = getPrimaryListingImageUrl(listing);
  const title = getListingTitle(listing, listing?.productName || "Untitled listing");

  return (
    <Link
      to={`/marketplace/${getListingId(listing)}`}
      className="group overflow-hidden rounded-2xl border border-border/70 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <article>
        <div className="h-52 bg-[#f0f2ec]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              width={300}
              height={200}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              No image available
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="line-clamp-1 text-sm font-semibold text-foreground">
            {title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-muted">
            {getListingLocation(listing) || "Ghana"}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              {formatListingPrice(getSortablePrice(listing))}
            </p>
            <span className="text-xs font-medium text-primary">
              View details
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-[#f0f5e7] px-2 py-0.5 text-[11px] font-medium text-[#375d2a]">
              MOQ {listing?.minimumOrderQty || 1}{" "}
              {listing?.unit || "unit"}
            </span>
            {listing?.negotiable && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                Negotiable
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
