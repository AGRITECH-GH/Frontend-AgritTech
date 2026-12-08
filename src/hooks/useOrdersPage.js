import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useOrders } from "@/hooks/useOrders";
import { useOrderStatusFilter } from "@/hooks/useOrderStatusFilter";
import { useRouteOrder } from "@/hooks/useRouteOrder";
import { filterOrdersByStatus } from "@/lib/orderList";

/**
 * The orders shown on the page: all of the user's orders, or the one the
 * address names, narrowed to the chosen status.
 */
export function useOrdersPage(role) {
  const { id: routeOrderId } = useParams();
  const { orders, loading, error, fetchOrders, updateStatus, getOrderById } = useOrders();
  const { statusFilter, chooseStatus } = useOrderStatusFilter(role);
  const routeOrder = useRouteOrder(routeOrderId, getOrderById);

  const shownOrders = useMemo(() => {
    const source = routeOrderId
      ? [routeOrder || orders.find((order) => order.id === routeOrderId)].filter(Boolean)
      : orders;
    return filterOrdersByStatus(source, statusFilter);
  }, [orders, routeOrderId, routeOrder, statusFilter]);

  return {
    orders,
    shownOrders,
    loading,
    error,
    fetchOrders,
    updateStatus,
    routeOrderId,
    statusFilter,
    chooseStatus,
  };
}
