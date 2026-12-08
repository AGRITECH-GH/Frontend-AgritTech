import { STATUS_META } from "@/lib/orderUtils";

/** The farmer view's title card, with how many orders there are. */
export default function FarmerOrdersHeader({ total, statusFilter, single = false }) {
  const label = statusFilter ? STATUS_META[statusFilter]?.label?.toLowerCase() : "total";
  return (
    <section className="mb-6 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Farmer Orders Dashboard
          </h1>
          <p className="text-sm text-muted">
            Orders from buyers for your listings, newest first.
          </p>
        </div>
        {!single && (
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-muted">
          {total} {label}
        </span>
        )}
      </div>
    </section>
  );
}
