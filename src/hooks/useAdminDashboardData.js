import { useCallback, useEffect, useState } from "react";
import { adminService, listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  DEFAULT_CHART_DATA,
  DEFAULT_REGIONAL_FOCUS,
  DEFAULT_STATS,
  FAILED_REGIONAL_FOCUS,
  FAILED_STATS,
  buildChartDataFromListings,
  buildRegionalFocusFromListings,
  normalizeStatsPayload,
} from "@/lib/adminDashboard";

/**
 * The overview's figures, and the chart and regional focus built from the
 * newest listings. Says which of the two failed; `failed` when both did.
 */
export function useAdminDashboardData() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [chartData, setChartData] = useState(DEFAULT_CHART_DATA);
  const [regionalFocus, setRegionalFocus] = useState(DEFAULT_REGIONAL_FOCUS);
  const [loading, setLoading] = useState(true);
  const [statsFailed, setStatsFailed] = useState(false);
  const [listingsFailed, setListingsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchOverview = async () => {
      setLoading(true);
      const [statsResult, listingsResult] = await Promise.allSettled([
        adminService.getDashboardStats(),
        listingsService.getListings({ page: 1, limit: 200 }),
      ]);
      if (cancelled) return;

      if (statsResult.status === "fulfilled") {
        setStats(normalizeStatsPayload(statsResult.value));
      } else {
        logger.error("Failed to fetch admin stats:", statsResult.reason);
        setStats(FAILED_STATS);
      }

      if (listingsResult.status === "fulfilled") {
        const listings = Array.isArray(listingsResult.value?.listings)
          ? listingsResult.value.listings
          : [];
        setChartData(buildChartDataFromListings(listings));
        setRegionalFocus(buildRegionalFocusFromListings(listings));
      } else {
        logger.error(
          "Failed to fetch listings for admin activity:",
          listingsResult.reason,
        );
        setChartData(DEFAULT_CHART_DATA);
        setRegionalFocus(FAILED_REGIONAL_FOCUS);
      }

      setStatsFailed(statsResult.status === "rejected");
      setListingsFailed(listingsResult.status === "rejected");
      setLoading(false);
    };

    fetchOverview();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return {
    stats,
    chartData,
    regionalFocus,
    loading,
    statsFailed,
    listingsFailed,
    failed: statsFailed && listingsFailed,
    retry: useCallback(() => setAttempt((count) => count + 1), []),
  };
}
