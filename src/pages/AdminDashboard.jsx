import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/context/useAuth";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminOverviewHeader from "@/components/admin/AdminOverviewHeader";
import StatCard from "@/components/dashboard/StatCard";
import ListingActivityChart from "@/components/admin/ListingActivityChart";
import RegionalFocusCard from "@/components/admin/RegionalFocusCard";
import NewestUsersCard from "@/components/admin/NewestUsersCard";
import AdminDashboardSkeleton from "@/components/admin/AdminDashboardSkeleton";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import { describeOverviewGaps } from "@/lib/adminDashboard";
import { getIdentifier } from "@/lib/entities";

/** The page each figure opens. */
const STAT_PAGES = {
  users: "/admin/users",
  listings: "/admin/listings",
  revenue: "/admin/revenue",
};

const OverviewGap = ({ message, onRetry }) => (
  <div
    role="status"
    className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
  >
    <AlertCircle aria-hidden="true" size={18} className="shrink-0" />
    <span className="flex-1">{message}</span>
    <button
      type="button"
      onClick={onRetry}
      className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
    >
      Try again
    </button>
  </div>
);

const Overview = ({ overview }) => {
  const navigate = useNavigate();
  if (overview.loading) return <AdminDashboardSkeleton />;

  const gap = describeOverviewGaps(overview);
  return (
    <>
      {overview.failed && (
        <OrdersLoadError
          message="We couldn't load the figures or listings. Check your connection and try again."
          onRetry={overview.retry}
        />
      )}
      {gap && <OverviewGap message={gap} onRetry={overview.retry} />}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        {overview.stats.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
            trendType={stat.trendType}
            onClick={
              STAT_PAGES[stat.id]
                ? () => navigate(STAT_PAGES[stat.id])
                : undefined
            }
          />
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <ListingActivityChart data={overview.chartData} />
        <RegionalFocusCard {...overview.regionalFocus} />
      </div>
    </>
  );
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const dashboard = useAdminDashboard();

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AdminOverviewHeader
          onDownloadReport={dashboard.downloadReport}
          downloading={dashboard.downloading}
        />
        <Overview overview={dashboard.overview} />
        <NewestUsersCard
          list={dashboard.users}
          actions={dashboard.userActions}
          currentUserId={getIdentifier(user)}
          searchText={dashboard.searchText}
          onSearchChange={dashboard.setSearchText}
          onClearSearch={dashboard.clearSearch}
        />
      </main>
    </AdminLayout>
  );
};

export default AdminDashboard;
