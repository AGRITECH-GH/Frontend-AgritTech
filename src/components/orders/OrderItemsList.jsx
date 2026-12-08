import { formatCurrency } from "@/lib/orderUtils";
import ItemThumbnail from "./ItemThumbnail";

/** An open order's items, each with quantity, unit price and line total. */
export default function OrderItemsList({ items }) {
  if (items.length === 0) return null;
  return (
    <div className="mb-4 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        Items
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
            <p className="text-xs text-muted">
              Qty: {item.quantity} ×{" "}
              {formatCurrency(item.unitPrice)}
            </p>
          </div>
          <span className="text-sm font-semibold text-foreground">
            {formatCurrency(item.totalPrice)}
          </span>
        </div>
      ))}
    </div>
  );
}
