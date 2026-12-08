import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/useAuth";
import { barterService, listingsService, ordersService } from "@/lib";
import { describeUpdateError } from "@/lib/barterProposals";
import { getIdentifier, toArray } from "@/lib/dashboardUtils";
import {
  DASHBOARD_PRODUCT_LIMIT,
  buildDashboardStats,
  buildRecentActivity,
  describeDashboardLoadError,
  pickDashboardProducts,
  pickWaitingOffers,
  readTotal,
} from "@/lib/farmerDashboard";
import { logger } from "@/lib/logger";

const EMPTY = { products: [], activeListings: 0, ordersToHandle: 0, offers: [], activity: [] };

/**
 * The farmer dashboard's data, loaded together: their active listings,
 * orders waiting for them, barter offers waiting for a reply and recent
 * orders. Answering an offer takes it off the list.
 */
export function useDashboard() {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;
  const userId = getIdentifier(user) ? String(getIdentifier(user)) : null;

  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;

    Promise.all([
      listingsService.getListings({ limit: DASHBOARD_PRODUCT_LIMIT, ownerId: userId, mine: true, status: "ACTIVE" }),
      ordersService.getMyOrders({ status: "PENDING", limit: 1 }),
      ordersService.getMyOrders({ limit: 5 }),
      barterService.getBarterRequests({ status: "PENDING" }),
    ])
      .then(([listings, pendingOrders, recentOrders, barter]) => {
        if (cancelled) return;
        setData({
          products: pickDashboardProducts(listings, userId),
          activeListings: readTotal(listings, "listings"),
          ordersToHandle: readTotal(pendingOrders, "orders"),
          offers: pickWaitingOffers(barter, userId),
          activity: buildRecentActivity(toArray(recentOrders?.orders)),
        });
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        logger.error("Failed to fetch dashboard data:", err);
        setError(describeDashboardLoadError(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const retry = () => {
    setLoading(true);
    setError("");
    setAttempt((n) => n + 1);
  };

  /** Accept or reject an offer; on success it leaves the list. */
  const updateBarterStatus = async (id, status) => {
    setUpdating(id);
    try {
      await barterService.updateBarterStatus(id, { status: status.toUpperCase() });
      setData((prev) => ({ ...prev, offers: prev.offers.filter((offer) => offer.id !== id) }));
      return { success: true };
    } catch (err) {
      logger.error("Failed to update barter offer:", err);
      return { success: false, error: describeUpdateError(err) };
    } finally {
      setUpdating(null);
    }
  };

  return {
    user,
    loading,
    error,
    retry,
    stats: buildDashboardStats({
      activeListings: data.activeListings,
      ordersToHandle: data.ordersToHandle,
      offersWaiting: data.offers.length,
    }),
    products: data.products,
    offers: data.offers,
    activity: data.activity,
    updating,
    updateBarterStatus,
  };
}
