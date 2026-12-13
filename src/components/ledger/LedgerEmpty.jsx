import { Link } from "react-router-dom";

/**
 * What to show instead of rows: a nudge to start selling when the farmer
 * has no orders yet, or a way back when the filters hide every order.
 */
const LedgerEmpty = ({ hasSales, onClear }) =>
  hasSales ? (
    <div className="py-10 text-center">
      <p className="text-sm font-semibold text-foreground">No orders match your search or filters.</p>
      <button
        type="button"
        onClick={onClear}
        className="mt-3 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface"
      >
        Clear filters
      </button>
    </div>
  ) : (
    <div className="py-10 text-center">
      <p className="text-sm font-semibold text-foreground">No sales yet</p>
      <p className="mt-1 text-sm text-muted">Orders for your produce will appear here.</p>
      <Link
        to="/farmer/inventory"
        className="mt-4 inline-block rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        Go to inventory
      </Link>
    </div>
  );

export default LedgerEmpty;
