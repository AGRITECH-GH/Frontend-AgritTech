import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { SIMILAR_SHOWN, formatListingPrice, getListingId } from "@/lib/listingDetails";
import DetailsCard from "./DetailsCard";

const GRID_CLASS = "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4";

const SimilarSkeleton = () => (
  <div className={GRID_CLASS}>
    {Array.from({ length: SIMILAR_SHOWN }).map((_, index) => (
      <div key={index} className="overflow-hidden rounded-lg border border-border/40">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-2 p-3">
          <Skeleton className="h-4 w-3/4 rounded-full" />
          <Skeleton className="h-3 w-1/2 rounded-full" />
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

const SimilarCard = ({ product }) => {
  const title = product?.title || product?.name || "Product";
  const imageUrl = getPrimaryListingImageUrl(product);

  return (
    <Link
      to={`/marketplace/${getListingId(product)}`}
      className="group rounded-lg border border-border/40 overflow-hidden hover:shadow-md transition"
    >
      <div className="aspect-square bg-[#f0f2ec] overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            width={200}
            height={200}
            className="w-full h-full object-cover group-hover:scale-105 transition"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted" aria-hidden="true">
            <Package className="h-10 w-10" />
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="font-semibold text-sm text-foreground truncate">
          {title}
        </p>
        <p className="text-xs text-muted mt-1">{product?.location || product?.region || "Ghana"}</p>
        <p className="font-bold text-sm text-primary mt-2">
          {formatListingPrice(product?.pricePerUnit ?? product?.price ?? 0)}
        </p>
      </div>
    </Link>
  );
};

const SimilarProducts = ({ products, loading }) => (
  <DetailsCard title="Similar Commodities" headingSpacing="mb-6">
    {loading ? (
      <SimilarSkeleton />
    ) : products.length > 0 ? (
      <div className={GRID_CLASS}>
        {products.map((product) => (
          <SimilarCard key={getListingId(product)} product={product} />
        ))}
      </div>
    ) : (
      <p className="text-center text-muted text-sm">
        No similar products found.
      </p>
    )}
  </DetailsCard>
);

export default SimilarProducts;
