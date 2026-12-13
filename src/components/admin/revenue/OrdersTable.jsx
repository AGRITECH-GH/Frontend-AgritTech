import { formatOrderAmount, formatOrderDate, orderAmountOf, orderDateOf, orderIdOf } from "@/lib/adminOrders";

const COLUMNS = ["Order ID", "Status", "Amount", "Created"];

const OrderRow = ({ order }) => (
  <tr className="border-b border-border/40">
    <td className="px-4 py-3 text-foreground">{orderIdOf(order) || "-"}</td>
    <td className="px-4 py-3 text-foreground/80">{order.status || "-"}</td>
    <td className="px-4 py-3 text-foreground/80">{formatOrderAmount(orderAmountOf(order))}</td>
    <td className="px-4 py-3 text-foreground/80">{formatOrderDate(orderDateOf(order))}</td>
  </tr>
);

/** One page of orders. */
const OrdersTable = ({ orders }) => (
  <div className="overflow-x-auto rounded-xl border border-border/50">
    <table className="w-full min-w-[760px] text-sm">
      <thead className="border-b border-border bg-surface/60">
        <tr>
          {COLUMNS.map((column) => (
            <th key={column} className="px-4 py-3 text-left font-medium text-foreground">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr>
            <td colSpan={COLUMNS.length} className="px-4 py-8 text-center text-muted">
              No orders found.
            </td>
          </tr>
        ) : (
          orders.map((order, index) => <OrderRow key={orderIdOf(order) || index} order={order} />)
        )}
      </tbody>
    </table>
  </div>
);

export default OrdersTable;
