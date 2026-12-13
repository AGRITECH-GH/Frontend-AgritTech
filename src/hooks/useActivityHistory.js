import { useEffect, useState } from "react";
import { barterService, ordersService } from "@/lib";
import {
  ACTIVITY_LOAD_ERROR,
  buildActivityItems,
  extractActivityOrders,
  extractBarterOffers,
} from "@/lib/activityHistory";

/** The farmer's orders and barter offers as events; an error only when neither loads. */
export function useActivityHistory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      setError(null);
      try {
        const [ordersRes, barterRes] = await Promise.allSettled([
          ordersService.getMyOrders({ limit: 50 }),
          barterService.getBarterRequests({ limit: 50 }),
        ]);

        if (
          ordersRes.status === "rejected" &&
          barterRes.status === "rejected"
        ) {
          setError(ACTIVITY_LOAD_ERROR);
          return;
        }

        const orders =
          ordersRes.status === "fulfilled"
            ? extractActivityOrders(ordersRes.value)
            : [];
        const barterOffers =
          barterRes.status === "fulfilled"
            ? extractBarterOffers(barterRes.value)
            : [];
        setItems(buildActivityItems(orders, barterOffers));
      } catch {
        setError(ACTIVITY_LOAD_ERROR);
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, []);

  return { items, loading, error };
}
