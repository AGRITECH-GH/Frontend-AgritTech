import { formatCurrency } from "@/lib/orderUtils";

/** The paid sales among the orders the table currently shows. */
const FilteredTotal = ({ total }) => (
  <div className="mt-4 text-right">
    <p className="text-sm text-muted">Sales shown</p>
    <div className="inline-block">
      <p className="text-3xl font-bold text-primary">{formatCurrency(total)}</p>
      <div className="mt-1 h-0.5 w-full rounded-full bg-primary" />
    </div>
    <p className="mt-1 text-xs text-muted">Paid orders only, not cancelled or awaiting payment</p>
  </div>
);

export default FilteredTotal;
