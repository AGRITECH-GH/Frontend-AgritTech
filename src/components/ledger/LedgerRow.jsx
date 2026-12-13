import { Wheat, Apple, Leaf, Carrot } from "lucide-react";
import { formatAmount, statusBadgeFor } from "@/lib/ledger";

// The icons take turns down the table
const PRODUCT_ICONS = [Wheat, Apple, Leaf, Carrot];

const ProductIcon = ({ index }) => {
  const Icon = PRODUCT_ICONS[index % PRODUCT_ICONS.length];
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50">
      <Icon className="h-5 w-5 text-primary" />
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const badge = statusBadgeFor(status);
  return <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${badge.className}`}>{badge.label}</span>;
};

/** One order in the ledger table. */
const LedgerRow = ({ entry, index }) => (
  <tr className="group">
    <td className="py-4 pr-4">
      <p className="font-semibold text-foreground">{entry.date}</p>
      <p className="text-xs text-muted">{entry.time}</p>
    </td>
    <td className="py-4 pr-4">
      <div className="flex items-center gap-3">
        <ProductIcon index={index} />
        <div>
          <p className="font-semibold text-foreground">{entry.name}</p>
          <p className="text-xs text-muted">{entry.trxId}</p>
        </div>
      </div>
    </td>
    <td className="py-4 pr-4 text-foreground/70">{entry.quantity}</td>
    <td className="py-4 pr-4 font-bold text-foreground">
      ₵{formatAmount(entry.totalPrice)}
    </td>
    <td className="py-4">
      <StatusBadge status={entry.status} />
    </td>
  </tr>
);

export default LedgerRow;
