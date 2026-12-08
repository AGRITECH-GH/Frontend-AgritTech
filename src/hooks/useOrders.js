import { useCallback, useEffect, useState } from "react";
import { ordersService } from "@/lib";
import { normalizeOrder } from "@/lib/orderUtils";

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (overrideParams = {}) => {
    setLoading(true);
    setError("");
    try {
      const response = await ordersService.getMyOrders(overrideParams);
      const list = response?.orders ?? response?.data?.orders ?? [];
      const pg = response?.pagination ?? response?.data?.pagination ?? {};
      setOrders(Array.isArray(list) ? list.map(normalizeOrder) : []);
      setPagination({
        page: Number(pg.page) || 1,
        totalPages: Number(pg.totalPages) || 1,
        total: Number(pg.total) || list.length,
      });
    } catch (err) {
      setError(err?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  const placeOrder = useCallback(async (orderData) => {
    const response = await ordersService.placeOrder(orderData);
    return response;
  }, []);

  const updateStatus = useCallback(
    async (id, status) => {
      const response = await ordersService.updateOrderStatus(id, { status });
      await fetchOrders();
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
    fetchOrders();
  }, [fetchOrders]);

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
