import { getCartItemListing } from "@/lib/cartPricing";
import OrderItemRow from "./OrderItemRow";

const itemKey = (item, index) => {
  const listing = getCartItemListing(item);
  return listing?._id || listing?.id || index;
};

const OrderItems = ({ items }) => (
  <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
    <h2 className="mb-3 text-base font-semibold text-foreground">
      Order Items ({items.length})
    </h2>
    {items.length === 0 ? (
      <p className="text-sm text-muted">Your cart is empty.</p>
    ) : (
      <div className="space-y-3">
        {items.map((item, index) => (
          <OrderItemRow key={itemKey(item, index)} item={item} />
        ))}
      </div>
    )}
  </div>
);

export default OrderItems;
