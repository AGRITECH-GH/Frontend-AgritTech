import { formatCurrency } from "@/lib/orderUtils";
import { describeItemQuantity } from "@/lib/orderList";
import ItemThumbnail from "./ItemThumbnail";

/** An open order's items, each with quantity, unit price and line total. */
export default function OrderItemsList({ items, heading = "Items" }) {
  if (items.length === 0) return null;
  return (
    <div className="mb-4 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {heading}
      </p>
      {items.map((item, idx) => (
        <div
          key={item.id || idx}
          className="flex items-center gap-3"
        >
          <ItemThumbnail item={item} framed />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {item.name}
            </p>
            <p className="text-xs text-muted">{describeItemQuantity(item)}</p>
          </div>
          <span className="text-sm font-semibold text-foreground">
            {formatCurrency(item.totalPrice)}
          </span>
        </div>
      ))}
    </div>
  );
}
