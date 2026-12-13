import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { REFUNDS_CHANGED_EVENT, REFUNDS_LOAD_ERROR } from "@/lib/refunds";

const PAGE_SIZE = 20;
const NONE_OWED = { count: 0, amount: 0 };

/** One page of refunds, to send or sent, with the total still owed. */
export function useRefunds() {
  const [tab, setTab] = useState("OWED");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState({ refunds: [], owed: NONE_OWED, pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await adminService.getRefunds({ status: tab, page, limit: PAGE_SIZE });
        if (cancelled) return;
        setData(response);
        // Sending the last refund on a page leaves that page empty
        if (page > response.pagination.totalPages) setPage(response.pagination.totalPages);
      } catch (err) {
        logger.error("Failed to load refunds:", err);
        if (!cancelled) setError(REFUNDS_LOAD_ERROR);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [tab, page, version]);

  const reload = () => setVersion((count) => count + 1);

  return {
    ...data,
    tab,
    loading,
    error,
    reload,
    changeTab: (value) => {
      setTab(value);
      setPage(1);
      setData((previous) => ({ ...previous, refunds: [], pagination: null }));
    },
    previousPage: () => setPage((current) => current - 1),
    nextPage: () => setPage((current) => current + 1),
    markSent: async (id, reference) => {
      const response = await adminService.markRefundSent(id, reference);
      reload();
      window.dispatchEvent(new CustomEvent(REFUNDS_CHANGED_EVENT));
      return response;
    },
  };
}
