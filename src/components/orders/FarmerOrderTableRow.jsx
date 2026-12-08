import { ChevronDown } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/orderUtils";
import { formatOrderNumber, getAllowedTransitions } from "@/lib/orderList";
import { useForcedOpen } from "@/hooks/useForcedOpen";
import { useOrderStatusChange } from "@/hooks/useOrderStatusChange";
import ItemThumbnail from "./ItemThumbnail";
import OrderStatusBadge from "./OrderStatusBadge";
import StatusActions from "./StatusActions";
import StatusChangeError from "./StatusChangeError";

const ItemLine = ({ item }) => (
  <div className="flex items-center gap-3 rounded-lg border border-border/40 px-3 py-2">
    <ItemThumbnail item={item} />
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium text-foreground">
        {item.name}
      </p>
      <p className="text-xs text-muted">
        Quantity: {item.quantity} @ Unit Price:{" "}
        {formatCurrency(item.unitPrice)} ={" "}
        {formatCurrency(item.totalPrice)}
      </p>
    </div>
  </div>
);

/** One order in the farmer's table, with its items and status buttons folding open below. */
export function FarmerOrderTableRow({
  order,
  onUpdateStatus,
  forceOpen = false,
  currentRole,
}) {
  const [open, setOpen] = useForcedOpen(forceOpen);
  const { updatingStatus, statusError, changeStatus } = useOrderStatusChange(order.id, onUpdateStatus);


  return (
    <>
      <tr className="border-b border-border/50 align-top">
        <td className="px-4 py-3 text-sm font-semibold text-foreground">
          #{formatOrderNumber(order.id)}
        </td>
        <td className="px-4 py-3 text-sm text-foreground">
          {order.buyerName || "-"}
        </td>
        <td className="px-4 py-3 text-sm text-muted">
          {formatDate(order.createdAt)}
        </td>
        <td className="px-4 py-3 text-sm text-foreground">
          {order.items.length}
        </td>
        <td className="px-4 py-3 text-sm font-semibold text-foreground">
          {formatCurrency(order.total)}
        </td>
        <td className="px-4 py-3">
          <OrderStatusBadge status={order.status} />
        </td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
          >
            {open ? "Hide" : "View"} items
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </td>
      </tr>

      {open && (
        <tr className="border-b border-border/50 bg-surface/40">
          <td colSpan={7} className="px-4 py-4">
            <div className="rounded-xl border border-border/60 bg-white p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Items in this order
              </p>

              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <ItemLine key={item.id || idx} item={item} />
                ))}
              </div>

              <StatusChangeError message={statusError} className="mt-3" />
              <StatusActions
                transitions={getAllowedTransitions(currentRole, order.status)}
                updatingStatus={updatingStatus}
                onChange={changeStatus}
                className="mt-3 flex flex-wrap gap-2"
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
