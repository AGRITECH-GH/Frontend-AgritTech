import { Star } from "lucide-react";

const StatCard = ({ label, children }) => (
  <div className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
    <p className="text-xs text-muted">{label}</p>
    {children}
  </div>
);

/** The user's figures: listings, sales, rating and reviews. */
export default function ProfileStats({ stats }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Total Listings">
        <p className="mt-1 text-2xl font-bold">{stats?.totalListings ?? 0}</p>
      </StatCard>
      <StatCard label="Completed Sales">
        <p className="mt-1 text-2xl font-bold">{stats?.completedSales ?? 0}</p>
      </StatCard>
      <StatCard label="Average Rating">
        <p className="mt-1 flex items-center gap-1 text-2xl font-bold">
          <Star className="h-5 w-5 text-amber-500" />
          {(Number(stats?.averageRating || 0) || 0).toFixed(1)}
        </p>
      </StatCard>
      <StatCard label="Reviews">
        <p className="mt-1 text-2xl font-bold">{stats?.totalReviews ?? 0}</p>
      </StatCard>
    </section>
  );
}
