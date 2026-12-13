import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { REFUNDS_CHANGED_EVENT } from "@/lib/refunds";

/** How many refunds are waiting to be sent; 0 while unknown. */
export function useRefundsOwedCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await adminService.getRefunds({ status: "OWED", page: 1, limit: 1 });
        if (!cancelled) setCount(response?.owed?.count ?? 0);
      } catch (err) {
        logger.warn("Failed to count the refunds owed:", err);
      }
    };

    load();
    window.addEventListener(REFUNDS_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(REFUNDS_CHANGED_EVENT, load);
    };
  }, []);

  return count;
}
