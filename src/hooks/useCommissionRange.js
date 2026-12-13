import { useEffect, useState } from "react";
import agentsService from "@/lib/agentsService";
import { DEFAULT_COMMISSION_RANGE, isCommissionRange } from "@/lib/commissionRange";
import { logger } from "@/lib/logger";

/** The commission range agents may choose from; asked for only when `enabled`. */
export function useCommissionRange(enabled) {
  const [range, setRange] = useState(DEFAULT_COMMISSION_RANGE);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;

    agentsService
      .getCommissionRange()
      .then((response) => {
        if (!cancelled && isCommissionRange(response)) setRange(response);
      })
      // The server checks the rate anyway, so the default range is good enough.
      .catch((err) => logger.warn("Failed to load the commission range:", err));

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return range;
}
