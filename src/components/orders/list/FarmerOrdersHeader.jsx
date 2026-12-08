/** The farmer view's title card, with how many orders there are. */
export default function FarmerOrdersHeader({ total }) {
  return (
    <section className="mb-6 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Farmer Orders Dashboard
          </h1>
          <p className="text-sm text-muted">
            Clear outline of your incoming orders and the items in each
            order.
          </p>
        </div>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-muted">
          {total} total
        </span>
      </div>
    </section>
  );
}
