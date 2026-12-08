import { useCallback, useEffect, useState } from "react";
import { ordersService } from "@/lib";
import { normalizeOrder } from "@/lib/orderUtils";
import { ORDERS_PAGE_SIZE } from "@/lib/orderList";

const LOAD_FAILED = "We couldn't load your orders. Check your connection and try again.";

/**
 * One page of the user's orders, optionally narrowed to a status. The
 * server filters and pages, so every order can be reached.
 */
export const useOrders = ({ status = "", page = 1, enabled = true } = {}) => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");

  // A quiet reload keeps the list on screen (after a status change).
  const fetchOrders = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) setLoading(true);
      setError("");
      try {
        const response = await ordersService.getMyOrders({
          page,
          limit: ORDERS_PAGE_SIZE,
          ...(status ? { status } : {}),
        });
        const list = response?.orders ?? response?.data?.orders ?? [];
        const pg = response?.pagination ?? response?.data?.pagination ?? {};
        setOrders(Array.isArray(list) ? list.map(normalizeOrder) : []);
        setPagination({
          page: Number(pg.page) || page,
          totalPages: Math.max(1, Number(pg.totalPages) || 1),
          total: Number(pg.total) || (Array.isArray(list) ? list.length : 0),
        });
      } catch {
        if (!quiet) setOrders([]);
        setError(LOAD_FAILED);
      } finally {
        setLoading(false);
      }
    },
    [page, status],
  );

  const placeOrder = useCallback(async (orderData) => {
    const response = await ordersService.placeOrder(orderData);
    return response;
  }, []);

  const updateStatus = useCallback(
    async (id, nextStatus, { reload = true } = {}) => {
      const response = await ordersService.updateOrderStatus(id, { status: nextStatus });
      if (reload) await fetchOrders({ quiet: true });
      return response;
    },
    [fetchOrders],
  );

  const getOrderById = useCallback(async (id) => {
    const response = await ordersService.getOrderById(id);
    return {
      ...response,
      order: normalizeOrder(response?.order || response?.data?.order || {}),
    };
  }, []);

  useEffect(() => {
    if (enabled) fetchOrders();
  }, [enabled, fetchOrders]);

  return {
    orders,
    pagination,
    loading,
    error,
    fetchOrders,
    placeOrder,
    updateStatus,
    getOrderById,
  };
};
