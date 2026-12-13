import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { formatCurrency } from "@/lib/orderUtils";

const ItemPicture = ({ image }) =>
  image ? (
    <img src={image} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50">
      <Package aria-hidden="true" className="h-5 w-5 text-primary" />
    </span>
  );

/*
 * On a phone each row is a small card (items across the top, then date and
 * amount, then quantity and status); from the sm breakpoint it is a table row.
 */
const CELL = "sm:table-cell sm:py-4 sm:pr-4 sm:align-middle";

/** One order in the ledger, linking to the order itself. */
const LedgerRow = ({ entry }) => (
  <tr className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 py-4 sm:table-row sm:py-0">
    <td className={`order-2 ${CELL}`}>
      <p className="text-sm font-semibold text-foreground">{entry.date}</p>
      <p className="text-xs text-muted">{entry.time}</p>
    </td>
    <td className={`order-1 col-span-2 ${CELL}`}>
      <div className="flex items-center gap-3">
        <ItemPicture image={entry.image} />
        <div className="min-w-0">
          <Link
            to={`/orders/${entry.id}`}
            className="font-semibold text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {entry.name}
          </Link>
          <p className="text-xs text-muted">Order #{entry.orderNumber}</p>
        </div>
      </div>
    </td>
    <td className={`order-4 text-foreground/70 ${CELL}`}>{entry.quantity}</td>
    <td className={`order-3 text-right font-bold text-foreground sm:text-left ${CELL}`}>
      {formatCurrency(entry.totalPrice)}
    </td>
    <td className={`order-5 text-right sm:pr-0 sm:text-left ${CELL}`}>
      <OrderStatusBadge status={entry.status} />
    </td>
  </tr>
);

export default LedgerRow;
