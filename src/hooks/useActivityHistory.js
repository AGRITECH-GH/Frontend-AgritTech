import { useCallback, useEffect, useState } from "react";
import { barterService, ordersService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { getIdentifier } from "@/lib/entities";
import { logger } from "@/lib/logger";
import {
  ACTIVITY_ORDERS_PER_PAGE,
  extractActivityOrders,
  readOrdersPage,
  toBarterEvents,
  toOrderEvents,
} from "@/lib/activityHistory";

const fetchOrderPage = (page) =>
  ordersService.getMyOrders({ page, limit: ACTIVITY_ORDERS_PER_PAGE });

/**
 * The farmer's orders, a page at a time, and all their barter offers, as
 * events. Says which source failed; `failed` only when neither loaded.
 */
export function useActivityHistory() {
  const { user } = useAuth();
  const userId = getIdentifier(user) ? String(getIdentifier(user)) : null;

  const [orderEvents, setOrderEvents] = useState([]);
  const [barterEvents, setBarterEvents] = useState([]);
  const [ordersPage, setOrdersPage] = useState({
    page: 1,
    total: 0,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [ordersFailed, setOrdersFailed] = useState(false);
  const [barterFailed, setBarterFailed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchActivity = async () => {
      setLoading(true);
      const [ordersRes, barterRes] = await Promise.allSettled([
        fetchOrderPage(1),
        barterService.getBarterRequests(),
      ]);
      if (cancelled) return;

      if (ordersRes.status === "fulfilled") {
        const orders = extractActivityOrders(ordersRes.value);
        setOrderEvents(toOrderEvents(orders));
        setOrdersPage({
          page: 1,
          ...readOrdersPage(ordersRes.value, 1, orders.length),
        });
      } else {
        logger.error("Failed to fetch orders for activity:", ordersRes.reason);
      }
      if (barterRes.status === "fulfilled") {
        setBarterEvents(toBarterEvents(barterRes.value, userId));
      } else {
        logger.error(
          "Failed to fetch barter offers for activity:",
          barterRes.reason,
        );
      }

      setOrdersFailed(ordersRes.status === "rejected");
      setBarterFailed(barterRes.status === "rejected");
      setLoading(false);
    };

    fetchActivity();

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const loadMoreOrders = async () => {
    const page = ordersPage.page + 1;
    setLoadingMore(true);
    setMoreFailed(false);
    try {
      const response = await fetchOrderPage(page);
      const orders = extractActivityOrders(response);
      setOrderEvents((current) => [...current, ...toOrderEvents(orders)]);
      setOrdersPage({
        page,
        ...readOrdersPage(response, page, orderEvents.length + orders.length),
      });
    } catch (err) {
      logger.error("Failed to fetch more orders for activity:", err);
      setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  return {
    orderEvents,
    barterEvents,
    ordersTotal: ordersPage.total,
    hasMoreOrders: ordersPage.hasMore,
    loading,
    ordersFailed,
    barterFailed,
    failed: ordersFailed && barterFailed,
    retry: useCallback(() => setAttempt((count) => count + 1), []),
    loadMoreOrders,
    loadingMore,
    moreFailed,
  };
}
