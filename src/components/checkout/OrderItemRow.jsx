import { ShoppingBag } from "lucide-react";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import {
  formatCartCurrency,
  getCartItemListing,
  getCartItemPrice,
  getCartItemQuantity,
} from "@/lib/cartPricing";

const OrderItemRow = ({ item }) => {
  const listing = getCartItemListing(item);
  const image = getPrimaryListingImageUrl(listing);
  const quantity = getCartItemQuantity(item);
  const price = getCartItemPrice(item);

  return (
    <div className="flex items-center gap-3">
      {image ? (
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          <img src={image} alt={listing?.name} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f0f4e5] text-primary">
          <ShoppingBag className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {listing?.name || listing?.title || "Product"}
        </p>
        <p className="text-xs text-muted">
          Qty: {quantity} × {formatCartCurrency(price)}
        </p>
      </div>
      <span className="text-sm font-semibold text-foreground">
        {formatCartCurrency(price * quantity)}
      </span>
    </div>
  );
};

export default OrderItemRow;
