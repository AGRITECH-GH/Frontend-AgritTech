import { formatListingPrice, getListingPrice } from "@/lib/listingDetails";

const ListingPriceBox = ({ listing }) => (
  <div className="rounded-xl border border-border/40 bg-[#f9faf7] p-4">
    <p className="text-xs uppercase tracking-wider text-muted mb-1">
      Price
    </p>
    <p className="text-4xl font-bold text-foreground">
      {formatListingPrice(getListingPrice(listing))}
    </p>
    <p className="text-xs text-muted mt-2">
      per {listing?.unit || "unit"}
    </p>
    <div className="mt-2 flex flex-wrap gap-2">
      <span className="rounded-full bg-[#eef5e5] px-2 py-0.5 text-[11px] font-medium text-[#365b2b]">
        MOQ{" "}
        {listing?.minimumOrderQty ||
          listing?.minOrder ||
          listing?.min_order ||
          1}{" "}
        {listing?.unit || "unit"}
      </span>
      {listing?.negotiable && (
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
          Price Negotiable
        </span>
      )}
    </div>
  </div>
);

export default ListingPriceBox;
