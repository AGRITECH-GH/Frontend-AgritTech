import { useCallback, useEffect, useState } from "react";
import { logger } from "@/lib/logger";

/** Loads one order: the order, or whether the server can't find it (or won't show it). */
const fetchOrder = async (id, getOrderById) => {
  try {
    const response = await getOrderById(id);
    const order = response?.order?.id ? response.order : null;
    return { id, order, missing: !order };
  } catch (err) {
    logger.warn("Could not load order details:", err);
    return { id, order: null, missing: err?.status === 404 || err?.status === 403 };
  }
};

/**
 * The order named in the address (/orders/:id), loaded on its own so it
 * shows even when it isn't on the first page of the list.
 */
export function useRouteOrder(routeOrderId, getOrderById) {
  const [result, setResult] = useState({ id: "", order: null, missing: false });

  useEffect(() => {
    if (!routeOrderId) return undefined;
    let active = true;
    fetchOrder(routeOrderId, getOrderById).then((next) => {
      if (active) setResult(next);
    });
    return () => {
      active = false;
    };
  }, [getOrderById, routeOrderId]);

  const reload = useCallback(async () => {
    if (routeOrderId) setResult(await fetchOrder(routeOrderId, getOrderById));
  }, [getOrderById, routeOrderId]);

  const current = result.id === routeOrderId;
  return {
    order: current ? result.order : null,
    loaded: current,
    missing: current && result.missing,
    reload,
  };
}
