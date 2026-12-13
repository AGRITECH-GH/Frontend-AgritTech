import { useEffect, useMemo, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { extractOrders, readOrderPagination } from "@/lib/adminOrders";

/** One page of every order on the platform, filtered by status. */
export function useAdminOrders() {
  const [statusFilter, setStatusFilter] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [orderLimit, setOrderLimit] = useState(20);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const query = useMemo(
    () => ({ status: statusFilter || undefined, page: orderPage, limit: orderLimit }),
    [statusFilter, orderPage, orderLimit],
  );

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await adminService.getAllOrders(query);
        if (cancelled) return;

        const found = extractOrders(response);
        setOrders(found);
        setPagination(readOrderPagination(response, query.page, query.limit, found.length));
      } catch (err) {
        logger.error("Failed to fetch orders:", err);
        if (!cancelled) {
          setError(err.message || "Failed to fetch orders.");
          setOrders([]);
          setPagination({ page: query.page, limit: query.limit, total: 0, totalPages: 1 });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [query]);

  const changeLimit = (limit) => {
    setOrderLimit(limit);
    setOrderPage(1);
  };

  return {
    statusFilter,
    setStatusFilter,
    orderLimit,
    changeLimit,
    applyFilter: () => setOrderPage(1),
    previousPage: () => setOrderPage((prev) => Math.max(1, prev - 1)),
    nextPage: () => setOrderPage((prev) => Math.min(pagination.totalPages || 1, prev + 1)),
    orders,
    pagination,
    loading,
    error,
  };
}
