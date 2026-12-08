import { ShoppingBag } from "lucide-react";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import {
  formatCartCurrency,
  getCartItemListing,
  getCartItemPrice,
  getCartItemQuantity,
} from "@/lib/cartPricing";
import { describeCheckoutQuantity } from "@/lib/checkout";

const OrderItemRow = ({ item }) => {
  const listing = getCartItemListing(item);
  const image = getPrimaryListingImageUrl(listing);
  const quantity = getCartItemQuantity(item);
  const price = getCartItemPrice(item);
  const seller = listing?.seller?.fullName;

  return (
    <li className="flex items-center gap-3">
      {image ? (
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          <img src={image} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f0f4e5] text-primary">
          <ShoppingBag aria-hidden="true" className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {listing?.title || listing?.name || "Product"}
        </p>
        <p className="text-xs text-muted">{describeCheckoutQuantity(quantity, price, listing?.unit)}</p>
        {seller && <p className="truncate text-xs text-muted">From {seller}</p>}
      </div>
      <span className="shrink-0 text-sm font-semibold text-foreground">
        {formatCartCurrency(price * quantity)}
      </span>
    </li>
  );
};

export default OrderItemRow;
