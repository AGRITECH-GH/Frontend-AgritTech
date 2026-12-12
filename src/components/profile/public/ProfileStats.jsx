import { Star } from "lucide-react";
import { describeRating } from "@/lib/publicProfile";

const StatCard = ({ label, children }) => (
  <div className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
    <p className="text-xs text-muted">{label}</p>
    {children}
  </div>
);

const Figure = ({ children }) => <p className="mt-1 text-2xl font-bold">{children}</p>;

/**
 * The user's figures. Farmers get listings for sale and completed sales;
 * everyone gets their rating, or "No ratings yet".
 */
export default function ProfileStats({ stats, forSaleCount, showSales }) {
  const rating = describeRating(stats);
  return (
    <section aria-label="Figures" className={`grid grid-cols-2 gap-4 ${showSales ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
      {showSales && (
        <>
          <StatCard label="Listings for sale">
            <Figure>{forSaleCount}</Figure>
          </StatCard>
          <StatCard label="Completed sales">
            <Figure>{stats?.completedSales ?? 0}</Figure>
          </StatCard>
        </>
      )}
      <StatCard label="Rating">
        {rating ? (
          <>
            <p className="mt-1 flex items-center gap-1 text-2xl font-bold" aria-label={rating.label}>
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              {rating.value}
            </p>
            <p className="text-xs text-muted">{rating.detail}</p>
          </>
        ) : (
          <p className="mt-2 text-sm font-medium text-muted">No ratings yet</p>
        )}
      </StatCard>
    </section>
  );
}
