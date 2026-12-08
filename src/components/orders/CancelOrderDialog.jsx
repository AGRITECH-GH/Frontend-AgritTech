import ModalDialog from "@/components/ui/ModalDialog";
import { describeCancelEffect, formatOrderNumber } from "@/lib/orderList";

/** Asks before cancelling, naming the order and what cancelling does. */
export default function CancelOrderDialog({ orderId, isBuyer, hasOtherSellers, saving, onConfirm, onKeep }) {
  return (
    <ModalDialog
      id={`cancel-order-${orderId}`}
      role="alertdialog"
      title={`Cancel order #${formatOrderNumber(orderId)}?`}
      description={describeCancelEffect({ isBuyer, hasOtherSellers })}
      onDismiss={saving ? undefined : onKeep}
    >
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onConfirm}
          disabled={saving}
          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Cancelling..." : "Cancel order"}
        </button>
        <button
          type="button"
          onClick={onKeep}
          disabled={saving}
          className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground"
        >
          Keep order
        </button>
      </div>
    </ModalDialog>
  );
}
