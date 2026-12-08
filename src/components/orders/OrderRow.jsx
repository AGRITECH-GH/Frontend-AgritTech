import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { transition } from "@/motionConfig";
import { getStatusMeta, formatDate, formatCurrency } from "@/lib/orderUtils";
import { formatOrderNumber } from "@/lib/orderList";
import { useOrderPaymentStatus } from "@/hooks/useOrderPaymentStatus";
import { useForcedOpen } from "@/hooks/useForcedOpen";
import DeliveredOrderLinks from "./DeliveredOrderLinks";
import OrderDetailsInfo from "./OrderDetailsInfo";
import PayNow from "./PayNow";
import OrderItemsList from "./OrderItemsList";
import OrderLifecycle from "./OrderLifecycle";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderStatusControls from "./OrderStatusControls";

/** One order as a card that opens to its progress, details, items and actions. */
export function OrderRow({ order, onUpdateStatus, currentRole, forceOpen = false }) {
  const [open, setOpen] = useForcedOpen(forceOpen);

  const meta = getStatusMeta(order.status);
  const StatusIcon = meta.icon;
  const showPaymentStatus = String(order.paymentMethod || "").toUpperCase() === "PAY_ONLINE";
  const { paymentStatus, paymentLoading } = useOrderPaymentStatus(order.id, open && showPaymentStatus);
  const isBuyer = currentRole === "BUYER";
  const items = order.items ?? [];
  const detailsId = `order-details-${order.id}`;
  const awaitingPayment =
    isBuyer &&
    showPaymentStatus &&
    order.status !== "CANCELLED" &&
    !paymentLoading &&
    String(paymentStatus || order.paymentStatus || "").toUpperCase() !== "SUCCESS";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      className="overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={detailsId}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[#f8faf4]"
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${meta.bg}`}
        >
          <StatusIcon aria-hidden="true" className={`h-4 w-4 ${meta.color}`} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            Order #{formatOrderNumber(order.id)}
          </p>
          <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
          <p className={`text-xs font-semibold sm:hidden ${meta.color}`}>{meta.label}</p>
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-bold text-foreground">
            {formatCurrency(order.total)}
          </p>
          <p className="text-xs text-muted">
            {items.length} item{items.length !== 1 ? "s" : ""}
          </p>
        </div>

        <ChevronDown
          aria-hidden="true"
          className={`ml-1 hidden h-4 w-4 shrink-0 text-muted transition-transform sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="details"
            id={detailsId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 px-5 pb-5 pt-4">
              {order.status !== "CANCELLED" && <OrderLifecycle status={order.status} />}

              <OrderDetailsInfo
                order={order}
                isBuyer={isBuyer}
                showPaymentStatus={showPaymentStatus}
                paymentStatus={paymentStatus}
                paymentLoading={paymentLoading}
              />

              {awaitingPayment && <PayNow orderId={order.id} />}

              <OrderItemsList items={items} />

              <OrderStatusControls
                order={order}
                role={currentRole}
                onUpdateStatus={onUpdateStatus}
                errorClassName="mb-3"
                actionsClassName="flex flex-wrap gap-2"
              />

              {isBuyer && order.status === "DELIVERED" && <DeliveredOrderLinks orderId={order.id} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
