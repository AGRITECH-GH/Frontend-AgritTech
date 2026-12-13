import { Link } from "react-router-dom";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { describeOrderRow } from "@/lib/adminOrders";

const COLUMNS = ["Order", "Buyer", "Items", "Amount", "Status", "Date"];

const OrderRow = ({ order }) => {
  const row = describeOrderRow(order);

  return (
    <tr className="border-b border-border/40">
      <td className="px-4 py-3 font-medium text-foreground">
        {row.id ? (
          <Link
            to={`/orders/${row.id}`}
            className="text-primary hover:underline"
          >
            {row.number}
          </Link>
        ) : (
          row.number
        )}
      </td>
      <td className="px-4 py-3">
        <p className="text-foreground">{row.buyerName}</p>
        {row.buyerEmail && (
          <p className="text-xs text-muted">{row.buyerEmail}</p>
        )}
      </td>
      <td className="px-4 py-3 text-foreground/80">{row.items}</td>
      <td className="px-4 py-3 text-foreground/80">{row.amount}</td>
      <td className="px-4 py-3">
        {row.status ? <OrderStatusBadge status={row.status} /> : "—"}
      </td>
      <td className="px-4 py-3 text-foreground/80">{row.date}</td>
    </tr>
  );
};

/** One page of orders; dimmed while the next page loads. */
const OrdersTable = ({ orders, refreshing = false }) => (
  <div
    className={`overflow-x-auto rounded-xl border border-border/50 transition-opacity ${refreshing ? "opacity-60" : ""}`}
  >
    <table aria-busy={refreshing} className="w-full min-w-[760px] text-sm">
      <thead className="border-b border-border bg-surface/60">
        <tr>
          {COLUMNS.map((column) => (
            <th
              key={column}
              scope="col"
              className="px-4 py-3 text-left font-medium text-foreground"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr>
            <td
              colSpan={COLUMNS.length}
              className="px-4 py-8 text-center text-muted"
            >
              No orders found.
            </td>
          </tr>
        ) : (
          orders.map((order, index) => (
            <OrderRow key={order.id || order._id || index} order={order} />
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default OrdersTable;
