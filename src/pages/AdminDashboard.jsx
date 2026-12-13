import { useNavigate } from "react-router-dom";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminOverviewHeader from "@/components/admin/AdminOverviewHeader";
import StatCard from "@/components/dashboard/StatCard";
import ListingActivityChart from "@/components/admin/ListingActivityChart";
import RegionalFocusCard from "@/components/admin/RegionalFocusCard";
import UserManagementTable from "@/components/admin/UserManagementTable";
import AdminDashboardSkeleton from "@/components/admin/AdminDashboardSkeleton";

/** The page each figure opens. */
const STAT_PAGES = {
  users: "/admin/users",
  listings: "/admin/listings",
  revenue: "/admin/revenue",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dashboard = useAdminDashboard();

  if (dashboard.loadingStats) {
    return (
      <AdminLayout>
        <AdminDashboardSkeleton />
      </AdminLayout>
    );
  }

  const { regionalFocus } = dashboard;

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AdminOverviewHeader
          searchQuery={dashboard.searchQuery}
          onSearch={(query) => {
            dashboard.setSearchQuery(query);
            dashboard.setCurrentPage(1);
          }}
          dateRange={dashboard.dateRange}
          onDateRangeChange={dashboard.onDateRangeChange}
          onGenerateReport={dashboard.onGenerateReport}
        />

        {dashboard.statsError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {dashboard.statsError}
          </div>
        )}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          {dashboard.stats.map((stat) => (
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
          <ListingActivityChart data={dashboard.chartData} />
          <RegionalFocusCard
            badge={regionalFocus.badge}
            title={regionalFocus.title}
            description={regionalFocus.description}
            imageUrl={regionalFocus.imageUrl}
            onReview={dashboard.onReviewRegion}
          />
        </div>

        <UserManagementTable
          users={dashboard.paginatedUsers}
          totalUsers={dashboard.totalUsers}
          currentPage={dashboard.currentPage}
          totalPages={dashboard.totalPages}
          onPageChange={dashboard.setCurrentPage}
          onToggle={dashboard.toggleUserStatus}
          onView={dashboard.onViewUser}
        />
      </main>
    </AdminLayout>
  );
};

export default AdminDashboard;
