import { ChevronDown } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/orderUtils";
import { formatOrderNumber, getSellerShare } from "@/lib/orderList";
import { useForcedOpen } from "@/hooks/useForcedOpen";
import OrderDetailsInfo from "./OrderDetailsInfo";
import OrderItemsList from "./OrderItemsList";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderStatusControls from "./OrderStatusControls";

/**
 * One order in the farmer's table. The farmer sees only their own items and
 * subtotal; the delivery details and status buttons fold open below.
 */
export function FarmerOrderTableRow({
  order,
  sellerId,
  onUpdateStatus,
  forceOpen = false,
  currentRole,
}) {
  const [open, setOpen] = useForcedOpen(forceOpen);
  const share = getSellerShare(order, sellerId);
  const number = formatOrderNumber(order.id);
  const detailsId = `farmer-order-${order.id}`;
  const cashOnDelivery = String(order.paymentMethod || "").toUpperCase() === "CASH_ON_DELIVERY";

  return (
    <>
      <tr className="border-b border-border/50 align-top">
        <th scope="row" className="px-4 py-3 text-left text-sm font-semibold text-foreground">
          #{number}
        </th>
        <td className="px-4 py-3 text-sm text-foreground">
          {order.buyerName || "-"}
        </td>
        <td className="px-4 py-3 text-sm text-muted">
          {formatDate(order.createdAt)}
        </td>
        <td className="px-4 py-3 text-sm text-foreground">
          {share.items.length}
        </td>
        <td className="px-4 py-3 text-sm font-semibold text-foreground">
          {formatCurrency(share.subtotal)}
        </td>
        <td className="px-4 py-3">
          <OrderStatusBadge status={order.status} />
        </td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={`${open ? "Hide" : "View"} order #${number}`}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
          >
            {open ? "Hide" : "View"} order
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </td>
      </tr>

      {open && (
        <tr id={detailsId} className="border-b border-border/50 bg-surface/40">
          <td colSpan={7} className="px-4 py-4">
            {/* Below lg the table scrolls sideways; keep the details in view. */}
            <div className="sticky left-4 w-[calc(100vw-5rem)] rounded-xl border border-border/60 bg-white p-4 lg:static lg:w-auto">
              <OrderDetailsInfo order={order} isBuyer={false} />

              {cashOnDelivery && order.status !== "CANCELLED" && (
                <p className="mb-4 text-sm text-foreground">
                  Collect {formatCurrency(share.subtotal)} in cash when you deliver
                  {share.hasOtherSellers ? " your items" : ""}.
                </p>
              )}

              <OrderItemsList
                items={share.items}
                heading={share.hasOtherSellers ? "Your items in this order" : "Items"}
              />

              {share.hasOtherSellers && (
                <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
                  This order also has items from other sellers, which aren&apos;t shown. Changing its status
                  changes it for them too.
                </p>
              )}

              <OrderStatusControls
                order={order}
                role={currentRole}
                hasOtherSellers={share.hasOtherSellers}
                onUpdateStatus={onUpdateStatus}
                errorClassName="mb-3"
                actionsClassName="flex flex-wrap gap-2"
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
