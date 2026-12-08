import { getAllowedTransitions } from "@/lib/orderList";
import { useOrderStatusChange } from "@/hooks/useOrderStatusChange";
import CancelOrderDialog from "./CancelOrderDialog";
import StatusActions from "./StatusActions";
import StatusChangeError from "./StatusChangeError";

/** The status buttons for one order, their error, and the cancel confirmation. */
export default function OrderStatusControls({ order, role, hasOtherSellers = false, onUpdateStatus, errorClassName, actionsClassName }) {
  const change = useOrderStatusChange(order.id, onUpdateStatus);
  return (
    <>
      <StatusChangeError message={change.statusError} className={errorClassName} />
      <StatusActions
        transitions={getAllowedTransitions(role, order.status)}
        updatingStatus={change.updatingStatus}
        onChange={change.requestChange}
        className={actionsClassName}
      />
      {change.confirmingCancel && (
        <CancelOrderDialog
          orderId={order.id}
          isBuyer={role === "BUYER"}
          hasOtherSellers={hasOtherSellers}
          saving={change.updatingStatus === "CANCELLED"}
          onConfirm={change.confirmCancel}
          onKeep={change.keepOrder}
        />
      )}
    </>
  );
}
