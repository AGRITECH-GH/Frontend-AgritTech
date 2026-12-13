import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { getPrimaryListingImageUrl } from "@/lib";
import { describeListingPrice } from "@/lib/marketplaceListings";

/** One listing for sale, opening its marketplace page. */
export default function PortfolioCard({ item }) {
  const imageUrl = getPrimaryListingImageUrl(item);
  return (
    <Link
      to={`/marketplace/${item.id}`}
      className="overflow-hidden rounded-xl border border-border/60 transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <div className="h-40 bg-[#f0f2ec]">
        {imageUrl ? (
          <img src={imageUrl} alt="" width={200} height={150} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-8 w-8 text-muted/60" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
        {item.category?.name && <p className="mt-1 text-xs text-muted">{item.category.name}</p>}
        <p className="mt-2 text-sm font-bold text-primary">{describeListingPrice(item)}</p>
      </div>
    </Link>
  );
}
