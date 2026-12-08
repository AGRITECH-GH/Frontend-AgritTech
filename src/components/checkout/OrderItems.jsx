import { getCartItemListing } from "@/lib/cartPricing";
import OrderItemRow from "./OrderItemRow";

const itemKey = (item, index) => {
  const listing = getCartItemListing(item);
  return listing?._id || listing?.id || index;
};

const OrderItems = ({ items }) => (
  <section aria-labelledby="checkout-items-title" className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
    <h2 id="checkout-items-title" className="mb-3 text-base font-semibold text-foreground">
      Your order ({items.length} {items.length === 1 ? "item" : "items"})
    </h2>
    <ul className="space-y-3">
      {items.map((item, index) => (
        <OrderItemRow key={itemKey(item, index)} item={item} />
      ))}
    </ul>
  </section>
);

export default OrderItems;
