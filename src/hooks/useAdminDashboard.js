import { useMemo, useState } from "react";
import { useAdminDashboardData } from "@/hooks/useAdminDashboardData";
import {
  buildDashboardReportRows,
  nextDateRange,
  pageAdminUsers,
  regionFromFocus,
  searchAdminUsers,
} from "@/lib/adminDashboard";
import { triggerCsvDownload } from "@/lib/csvDownload";

/** The admin overview: its data, the users search and pages, and its actions. */
export function useAdminDashboard() {
  const data = useAdminDashboardData();
  const { stats, chartData, regionalFocus, users, setUsers } = data;

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [dateRange, setDateRange] = useState("Last 30 Days");

  const filteredUsers = useMemo(
    () => searchAdminUsers(users, searchQuery),
    [users, searchQuery],
  );
  const { pageUsers, totalPages } = pageAdminUsers(filteredUsers, currentPage);

  const searchFor = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "suspended" : "active" }
          : u,
      ),
    );
  };

  const onViewUser = (id) => {
    const selectedUser = users.find((user) => String(user.id) === String(id));
    if (selectedUser) searchFor(selectedUser.email || selectedUser.name || "");
  };

  const onGenerateReport = () => {
    const rows = buildDashboardReportRows({
      generatedAt: new Date().toISOString(),
      dateRange,
      stats,
      chartData,
      regionalFocus,
      users: filteredUsers,
    });
    triggerCsvDownload(
      "admin_dashboard_report.csv",
      ["Section", "Value"],
      rows,
    );
  };

  const onReviewRegion = () => {
    const region = regionFromFocus(regionalFocus);
    if (region) searchFor(region);
  };

  return {
    stats,
    loadingStats: data.loading,
    statsError: data.error,
    chartData,
    regionalFocus,
    paginatedUsers: pageUsers,
    totalUsers: filteredUsers.length,
    currentPage,
    totalPages,
    setCurrentPage,
    searchQuery,
    setSearchQuery,
    dateRange,
    onDateRangeChange: () => setDateRange(nextDateRange),
    toggleUserStatus,
    onViewUser,
    onGenerateReport,
    onReviewRegion,
  };
}
