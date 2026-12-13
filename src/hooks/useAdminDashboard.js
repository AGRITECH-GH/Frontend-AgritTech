import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { useAdminDashboardData } from "@/hooks/useAdminDashboardData";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useAdminUserActions } from "@/hooks/useAdminUserActions";
import { buildDashboardReportRows, reportFileName } from "@/lib/adminDashboard";
import { extractUsers, normalizeUser } from "@/lib/adminUsers";
import { triggerCsvDownload } from "@/lib/csvDownload";

/** Newest users shown at a time. */
export const OVERVIEW_USERS_PAGE_SIZE = 5;

/** How long typing must pause before the users search runs. */
export const USER_SEARCH_DELAY_MS = 300;

/** The most users the report lists. */
const REPORT_USER_LIMIT = 200;

/**
 * The admin overview: its figures, chart and regional focus; the newest
 * users, searchable, a page at a time, with saving enable/disable; and the
 * CSV report.
 */
export function useAdminDashboard() {
  const overview = useAdminDashboardData();
  const users = useAdminUsers({ pageSize: OVERVIEW_USERS_PAGE_SIZE });
  const userActions = useAdminUserActions(users);
  const { setFilter } = users;
  const appliedSearch = users.filters.search;

  const [searchText, setSearchText] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (searchText === appliedSearch) return undefined;
    const timer = setTimeout(
      () => setFilter("search", searchText),
      USER_SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [searchText, appliedSearch, setFilter]);

  const clearSearch = () => {
    setSearchText("");
    setFilter("search", "");
  };

  const downloadReport = async () => {
    setDownloading(true);
    let reportUsers = [];
    let usersFailed = false;
    try {
      const response = await adminService.getAllUsers({
        search: appliedSearch.trim() || undefined,
        page: 1,
        limit: REPORT_USER_LIMIT,
      });
      reportUsers = extractUsers(response).map(normalizeUser);
    } catch (err) {
      logger.error("Failed to fetch users for the admin report:", err);
      usersFailed = true;
    }

    const now = new Date();
    const rows = buildDashboardReportRows({
      generatedAt: now.toISOString(),
      stats: overview.stats,
      chartData: overview.chartData,
      regionalFocus: overview.regionalFocus,
      users: reportUsers,
      usersFailed,
    });
    triggerCsvDownload(reportFileName(now), ["Section", "Value"], rows);
    setDownloading(false);
  };

  return {
    overview,
    users,
    userActions,
    searchText,
    setSearchText,
    clearSearch,
    downloadReport,
    downloading,
  };
}
