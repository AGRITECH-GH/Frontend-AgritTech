import { formatAmount } from "@/lib/ledger";

/** The sum of the orders the table currently matches. */
const FilteredTotal = ({ total }) => (
  <div className="mt-4 text-right">
    <p className="text-sm text-muted">Total Filtered Period:</p>
    <div className="inline-block">
      <p className="text-3xl font-bold text-primary">
        <span className="mr-1 text-lg font-semibold text-muted">₵</span>
        {formatAmount(total)}
      </p>
      <div className="mt-1 h-0.5 w-full rounded-full bg-primary" />
    </div>
  </div>
);

export default FilteredTotal;
