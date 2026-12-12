import { Link } from "react-router-dom";
import { getPrimaryListingImageUrl } from "@/lib";
import { formatProfilePrice } from "@/lib/publicProfile";

/** One of the user's listings, opening its marketplace page. */
export default function PortfolioCard({ item }) {
  const imageUrl = getPrimaryListingImageUrl(item);
  return (
    <Link
      to={`/marketplace/${item.id}`}
      className="overflow-hidden rounded-xl border border-border/60 transition hover:shadow-md"
    >
      <div className="h-40 bg-[#f0f2ec]">
        {imageUrl ? (
          <img src={imageUrl} alt={item.title} width={200} height={150} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">No image</div>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
        <p className="mt-1 text-xs text-muted">{item.category?.name || "Uncategorized"}</p>
        <p className="mt-2 text-sm font-bold text-primary">
          {formatProfilePrice(item.pricePerUnit)} / {item.unit}
        </p>
      </div>
    </Link>
  );
}
