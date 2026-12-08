import { useState } from "react";
import { useParams } from "react-router-dom";
import { useOrders } from "@/hooks/useOrders";
import { useOrderStatusFilter } from "@/hooks/useOrderStatusFilter";
import { useRouteOrder } from "@/hooks/useRouteOrder";

/**
 * What the orders page shows: a page of the user's orders with the chosen
 * status, or just the one order the address names.
 */
export function useOrdersPage(role) {
  const { id: routeOrderId } = useParams();
  const { statusFilter, chooseStatus } = useOrderStatusFilter(role);

  // A new status starts again from the first page.
  const [pageState, setPageState] = useState({ status: statusFilter, page: 1 });
  const page = pageState.status === statusFilter ? pageState.page : 1;
  const goToPage = (next) => setPageState({ status: statusFilter, page: next });

  const list = useOrders({ status: routeOrderId ? "" : statusFilter, page, enabled: !routeOrderId });
  const route = useRouteOrder(routeOrderId, list.getOrderById);

  const single = Boolean(routeOrderId);
  const shownOrders = single ? [route.order].filter(Boolean) : list.orders;

  const updateStatus = async (id, status) => {
    const response = await list.updateStatus(id, status, { reload: !single });
    if (single) await route.reload();
    return response;
  };

  return {
    single,
    routeOrderId,
    shownOrders,
    loading: single ? !route.loaded : list.loading,
    missing: single && route.missing,
    error: single ? "" : list.error,
    retry: list.fetchOrders,
    fetchOrders: list.fetchOrders,
    pagination: list.pagination,
    goToPage,
    updateStatus,
    statusFilter,
    chooseStatus,
  };
}
