import { Wallet } from "lucide-react";
import { formatPaymentMethod, listSellerNames } from "@/lib/orderList";

const Detail = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <span className="text-muted">{label}</span>
    {children}
  </div>
);

/** Payment, delivery, the other party and the buyer's notes for an open order. */
export default function OrderDetailsInfo({ order, isBuyer, showPaymentStatus = false, paymentStatus, paymentLoading }) {
  const sellers = listSellerNames(order);
  return (
    <div className="mb-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
      <Detail label="Payment Method">
        <p className="font-medium text-foreground capitalize">
          {formatPaymentMethod(order.paymentMethod)}
        </p>
      </Detail>
      {showPaymentStatus && (
        <Detail label="Payment Status">
          <p className="inline-flex items-center gap-1.5 font-medium text-foreground capitalize">
            <Wallet aria-hidden="true" className="h-4 w-4 text-primary" />
            {paymentLoading
              ? "Checking..."
              : (paymentStatus || order.paymentStatus || "Pending").toLowerCase()}
          </p>
        </Detail>
      )}
      <Detail label="Delivery Address">
        <p className="font-medium text-foreground">
          {order.deliveryAddress || "—"}
        </p>
      </Detail>
      {isBuyer ? (
        sellers && (
          <Detail label={sellers.includes(", ") ? "Sellers" : "Seller"}>
            <p className="font-medium text-foreground">{sellers}</p>
          </Detail>
        )
      ) : (
        order.buyerName && (
          <Detail label="Buyer">
            <p className="font-medium text-foreground">{order.buyerName}</p>
          </Detail>
        )
      )}
      {order.notes && (
        <div className="sm:col-span-2">
          <span className="text-muted">Notes</span>
          <p className="font-medium text-foreground">{order.notes}</p>
        </div>
      )}
    </div>
  );
}
