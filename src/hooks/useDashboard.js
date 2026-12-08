import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/useAuth";
import { barterService, listingsService, ordersService } from "@/lib";
import { getIdentifier, toArray } from "@/lib/dashboardUtils";
import {
  buildDashboardStats,
  buildRecentActivity,
  pickDashboardProducts,
  pickIncomingOffers,
} from "@/lib/farmerDashboard";
import { logger } from "@/lib/logger";

const OFFER_ACTIONS = {
  accept: { status: "ACCEPTED", done: "Barter request accepted successfully.", failed: "Failed to accept barter offer." },
  decline: { status: "REJECTED", done: "Barter request rejected successfully.", failed: "Failed to decline barter offer." },
};

/**
 * The farmer dashboard's data: their products, orders, incoming barter
 * offers and recent activity, and accepting or declining an offer.
 */
export function useDashboard() {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;
  const currentUserId = getIdentifier(user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [barterOffers, setBarterOffers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [processingOfferId, setProcessingOfferId] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;

      setLoading(true);
      setError(null);
      try {
        const listingsRes = await listingsService.getListings({ limit: 100, ownerId: currentUserId, mine: true });
        setListings(pickDashboardProducts(listingsRes, currentUserId));

        const ordersRes = await ordersService.getMyOrders({ limit: 10 });
        const recentOrders = toArray(ordersRes?.orders);
        setOrders(recentOrders);

        const barterRes = await barterService.getBarterRequests({ status: "PENDING" });
        setBarterOffers(pickIncomingOffers(barterRes, currentUserId));

        setActivity(buildRecentActivity(recentOrders));
      } catch (err) {
        logger.error("Failed to fetch dashboard data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, currentUserId]);

  const stats = buildDashboardStats({
    productCount: listings.length,
    orderCount: orders.length,
    offerCount: barterOffers.length,
  });

  const answerOffer = async (id, action) => {
    if (!id) return { success: false, error: "Invalid barter request." };
    const { status, done, failed } = OFFER_ACTIONS[action];

    setActionNotice(null);
    setProcessingOfferId(id);
    try {
      await barterService.updateBarterStatus(id, { status });
      setBarterOffers((prev) => prev.filter((o) => o.id !== id));
      setActionNotice({ type: "success", message: done });
      return { success: true };
    } catch (err) {
      logger.error(`${failed.replace(/\.$/, "")}:`, err);
      const message = err.message || failed;
      setError(message);
      setActionNotice({ type: "error", message });
      return { success: false, error: message };
    } finally {
      setProcessingOfferId(null);
    }
  };

  return {
    user: user || { name: "User", avatarUrl: null },
    stats,
    products: listings,
    barterOffers,
    newBarterCount: barterOffers.length,
    processingOfferId,
    actionNotice,
    activity,
    reviewOffer: (id) => answerOffer(id, "accept"),
    declineOffer: (id) => answerOffer(id, "decline"),
    clearActionNotice: () => setActionNotice(null),
    loading,
    error,
  };
}
