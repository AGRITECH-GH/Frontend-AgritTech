import { useEffect, useState } from "react";
import { logger } from "@/lib/logger";

/**
 * How many things wait for an admin; 0 while unknown. Counts again whenever
 * `changedEvent` fires on window. `fetchCount` must keep its identity.
 */
export function useWaitingCount(fetchCount, changedEvent) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const waiting = await fetchCount();
        if (!cancelled) setCount(waiting);
      } catch (err) {
        logger.warn("Failed to count what is waiting:", err);
      }
    };

    load();
    window.addEventListener(changedEvent, load);
    return () => {
      cancelled = true;
      window.removeEventListener(changedEvent, load);
    };
  }, [fetchCount, changedEvent]);

  return count;
}
