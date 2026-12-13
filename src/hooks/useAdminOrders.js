import { useCallback, useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  extractOrders,
  ORDERS_LOAD_ERROR,
  readOrderPagination,
} from "@/lib/adminOrders";

/**
 * One page of every order on the platform, filtered by status. `loading`
 * is only the first fetch; later ones set `refreshing` and keep the page
 * already shown.
 */
export function useAdminOrders() {
  const [statusFilter, setStatusFilterState] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [orderLimit, setOrderLimit] = useState(20);
  const [attempt, setAttempt] = useState(0);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const query = {
      status: statusFilter || undefined,
      page: orderPage,
      limit: orderLimit,
    };

    const fetchOrders = async () => {
      setRefreshing(true);
      setError(null);

      try {
        const response = await adminService.getAllOrders(query);
        if (cancelled) return;

        const found = extractOrders(response);
        setOrders(found);
        setPagination(
          readOrderPagination(response, query.page, query.limit, found.length),
        );
      } catch (err) {
        logger.error("Failed to fetch orders:", err);
        if (!cancelled) setError(ORDERS_LOAD_ERROR);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [statusFilter, orderPage, orderLimit, attempt]);

  const setStatusFilter = (status) => {
    setStatusFilterState(status);
    setOrderPage(1);
  };

  const changeLimit = (limit) => {
    setOrderLimit(limit);
    setOrderPage(1);
  };

  return {
    statusFilter,
    setStatusFilter,
    orderLimit,
    changeLimit,
    previousPage: () => setOrderPage((prev) => Math.max(1, prev - 1)),
    nextPage: () =>
      setOrderPage((prev) => Math.min(pagination.totalPages, prev + 1)),
    retry: useCallback(() => setAttempt((count) => count + 1), []),
    orders,
    pagination,
    loading,
    refreshing,
    error,
  };
}
