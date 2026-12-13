import { Link } from "react-router-dom";
import { describeNoRefunds, describeRefund } from "@/lib/refunds";

const CELL = "px-4 py-3 align-top text-foreground/80";

const COLUMNS = {
  OWED: ["Order", "Buyer", "Cancelled items", "Amount", "Payment reference", "Owed since", "Action"],
  SENT: ["Order", "Buyer", "Cancelled items", "Amount", "Refund reference", "Sent", "Sent by"],
};

const RefundRow = ({ refund, tab, onSend }) => {
  const row = describeRefund(refund);

  return (
    <tr className="border-b border-border/40">
      <td className={CELL}>
        <Link to={`/orders/${row.orderId}`} className="font-medium text-primary hover:underline">
          {row.orderNumber}
        </Link>
      </td>
      <td className={CELL}>
        <p className="text-foreground">{row.buyerName}</p>
        {row.buyerEmail && <p className="text-xs text-muted">{row.buyerEmail}</p>}
      </td>
      <td className={CELL}>
        <p>{row.items}</p>
        <p className="text-xs text-muted">Sold by {row.sellers}</p>
      </td>
      <td className={`${CELL} whitespace-nowrap font-semibold text-foreground`}>{row.amount}</td>
      <td className={`${CELL} break-all font-mono text-xs`}>
        {tab === "OWED" ? row.paymentReference : row.refundReference}
      </td>
      <td className={`${CELL} whitespace-nowrap`}>{tab === "OWED" ? row.owedSince : row.sentOn}</td>
      <td className={CELL}>
        {tab === "OWED" ? (
          <button
            type="button"
            onClick={() => onSend(refund)}
            aria-label={`Mark the refund for order ${row.orderNumber} as sent`}
            className="whitespace-nowrap rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            Mark as sent
          </button>
        ) : (
          row.sentBy
        )}
      </td>
    </tr>
  );
};

/** One page of refunds; dimmed while another loads. */
const RefundsTable = ({ refunds, tab, loading, onSend }) => (
  <div
    className={`overflow-x-auto rounded-xl border border-border/50 transition-opacity ${loading ? "opacity-60" : ""}`}
  >
    <table aria-busy={loading} className="w-full min-w-[860px] text-sm">
      <thead className="border-b border-border bg-surface/60">
        <tr>
          {COLUMNS[tab].map((column) => (
            <th key={column} scope="col" className="px-4 py-3 text-left font-medium text-foreground">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {refunds.length === 0 ? (
          <tr>
            <td colSpan={COLUMNS[tab].length} className="px-4 py-8 text-center text-muted">
              {loading ? "Loading refunds…" : describeNoRefunds(tab)}
            </td>
          </tr>
        ) : (
          refunds.map((refund) => <RefundRow key={refund.id} refund={refund} tab={tab} onSend={onSend} />)
        )}
      </tbody>
    </table>
  </div>
);

export default RefundsTable;
