import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import ActivityFilters from "@/components/activity/ActivityFilters";
import ActivityRow from "@/components/activity/ActivityRow";
import ActivityListSkeleton from "@/components/activity/ActivityListSkeleton";
import { useActivityHistory } from "@/hooks/useActivityHistory";
import { filterActivity } from "@/lib/activityHistory";

const ActivityList = ({ loading, error, items, activeFilter }) => {
  if (loading) return <ActivityListSkeleton />;
  if (error)
    return <div className="py-12 text-center text-sm text-muted">{error}</div>;
  if (items.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted">
        No activity found
        {activeFilter !== "all" ? " for this filter" : ""}.
      </div>
    );
  }
  return (
    <div className="divide-y divide-border">
      {items.map((item) => (
        <ActivityRow key={item.id} item={item} />
      ))}
    </div>
  );
};

const Activity = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("all");
  const { items, loading, error } = useActivityHistory();

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      <main className="container py-6 lg:py-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h1 className="mb-1 text-2xl font-bold text-foreground">
          Activity History
        </h1>
        <p className="mb-6 text-sm text-muted">
          All your farm events and transactions, newest first.
        </p>

        <ActivityFilters
          items={items}
          activeFilter={activeFilter}
          onChange={setActiveFilter}
        />

        <div className="rounded-2xl bg-white shadow-sm">
          <ActivityList
            loading={loading}
            error={error}
            items={filterActivity(items, activeFilter)}
            activeFilter={activeFilter}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Activity;
