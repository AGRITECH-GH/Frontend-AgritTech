import { FarmerOrderTableRow } from "@/components/orders/FarmerOrderTableRow";
import { FARMER_COLUMNS, HEADING_CLASS, LAST_HEADING_CLASS } from "./OrderTableColumns";

/** The farmer's orders, one row each, with the items folding open below a row. */
export default function FarmerOrdersTable({ orders, role, sellerId, openOrderId, onUpdateStatus }) {
  const last = FARMER_COLUMNS.length - 1;
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-white shadow-sm">
      <table className="w-full min-w-[860px] text-left">
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {FARMER_COLUMNS.map((column, idx) => (
              <th key={column.heading} scope="col" className={idx === last ? LAST_HEADING_CLASS : HEADING_CLASS}>
                {column.heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <FarmerOrderTableRow
              key={order.id}
              order={order}
              sellerId={sellerId}
              onUpdateStatus={onUpdateStatus}
              currentRole={role}
              forceOpen={openOrderId === order.id}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
