/** The banner at the top of the marketplace. */
export default function MarketplaceHero() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-[radial-gradient(circle_at_top_left,_#eef6e3_0%,_#f8faf4_45%,_#ffffff_100%)] p-6 shadow-sm md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Buyer Marketplace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Fresh Produce and Farm Goods
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted md:text-base">
          Browse verified listings, compare offers, and buy directly from
          trusted farmers.
        </p>
      </div>
    </section>
  );
}
