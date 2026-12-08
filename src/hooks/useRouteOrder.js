import { useEffect, useState } from "react";
import { normalizeOrder } from "@/lib/orderUtils";
import { logger } from "@/lib/logger";

/** The order named in the address (/orders/:id), loaded on its own. */
export function useRouteOrder(routeOrderId, getOrderById) {
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!routeOrderId) return;

    let active = true;
    const loadOrder = async () => {
      try {
        const response = await getOrderById(routeOrderId);
        if (!active) return;
        setSelectedOrder(
          normalizeOrder(response?.order || response?.data?.order || {}),
        );
      } catch (err) {
        // Fall back to the order from the list, if it is there.
        logger.warn("Could not load order details:", err);
        if (!active) return;
        setSelectedOrder(null);
      }
    };

    loadOrder();
    return () => {
      active = false;
    };
  }, [getOrderById, routeOrderId]);

  return selectedOrder?.id === routeOrderId ? selectedOrder : null;
}
