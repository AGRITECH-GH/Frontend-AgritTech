import { useEffect, useState } from "react";
import { adminService, listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  DEFAULT_CHART_DATA,
  DEFAULT_REGIONAL_FOCUS,
  DEFAULT_STATS,
  buildChartDataFromListings,
  buildRegionalFocusFromListings,
  extractUsers,
  normalizeStatsPayload,
  normalizeUser,
} from "@/lib/adminDashboard";

const LOAD_ERROR = "Failed to load admin dashboard data.";

/**
 * The overview's figures, users, chart and regional focus. Each source
 * that fails falls back to its default; the error shows only when all do.
 */
export function useAdminDashboardData() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [chartData, setChartData] = useState(DEFAULT_CHART_DATA);
  const [regionalFocus, setRegionalFocus] = useState(DEFAULT_REGIONAL_FOCUS);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchAdminData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [statsResult, usersResult, listingsResult] =
          await Promise.allSettled([
            adminService.getDashboardStats(),
            adminService.getAllUsers({ page: 1, limit: 200 }),
            listingsService.getListings({ page: 1, limit: 200 }),
          ]);

        if (cancelled) return;

        if (statsResult.status === "fulfilled") {
          setStats(normalizeStatsPayload(statsResult.value));
        } else {
          logger.error("Failed to fetch admin stats:", statsResult.reason);
          setStats(DEFAULT_STATS);
        }

        if (usersResult.status === "fulfilled") {
          setUsers(extractUsers(usersResult.value).map(normalizeUser));
        } else {
          logger.error("Failed to fetch admin users:", usersResult.reason);
          setUsers([]);
        }

        const listings =
          listingsResult.status === "fulfilled" &&
          Array.isArray(listingsResult.value?.listings)
            ? listingsResult.value.listings
            : [];
        if (listingsResult.status !== "fulfilled") {
          logger.error(
            "Failed to fetch listings for admin activity:",
            listingsResult.reason,
          );
        }

        setChartData(buildChartDataFromListings(listings));
        setRegionalFocus(buildRegionalFocusFromListings(listings));

        if (
          [statsResult, usersResult, listingsResult].every(
            (result) => result.status !== "fulfilled",
          )
        ) {
          setError(LOAD_ERROR);
        }
      } catch (err) {
        logger.error("Failed to fetch admin dashboard data:", err);
        if (!cancelled) {
          setError(err.message || LOAD_ERROR);
          setStats(DEFAULT_STATS);
          setUsers([]);
          setChartData(DEFAULT_CHART_DATA);
          setRegionalFocus(DEFAULT_REGIONAL_FOCUS);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAdminData();

    return () => {
      cancelled = true;
    };
  }, []);

  return { stats, chartData, regionalFocus, users, setUsers, loading, error };
}
