import { useCallback, useEffect, useState } from "react";
import { barterService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { getIdentifier } from "@/lib/entities";
import { logger } from "@/lib/logger";
import {
  canCancelRequest,
  countRequests,
  describeLoadError,
  describeUpdateError,
  filterByTab,
  normalizeBarterRequests,
  searchRequests,
  sortNewestFirst,
} from "@/lib/barterProposals";

/**
 * The signed-in farmer's barter proposals: loading them, the tab and search
 * that narrow them, and changing a proposal's status.
 */
export function useBarterProposals() {
  const { user } = useAuth();
  const [barterRequests, setBarterRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updating, setUpdating] = useState(null);

  const currentUserId = getIdentifier(user) ? String(getIdentifier(user)) : null;

  /** Loads the proposals; a quiet reload keeps the current ones on screen meanwhile. */
  const fetchBarterRequests = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) setLoading(true);
      setError(null);
      try {
        const response = await barterService.getBarterRequests();
        setBarterRequests(normalizeBarterRequests(response, currentUserId));
      } catch (err) {
        logger.error("Failed to fetch barter requests:", err);
        setError(describeLoadError(err));
        if (!quiet) setBarterRequests([]);
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [currentUserId],
  );

  useEffect(() => {
    fetchBarterRequests();
  }, [fetchBarterRequests]);

  const updateBarterStatus = async (barterRequestId, newStatus) => {
    setUpdating(barterRequestId);
    try {
      await barterService.updateBarterStatus(barterRequestId, { status: newStatus.toUpperCase() });
      const status = newStatus.toLowerCase();
      setBarterRequests((prev) =>
        prev.map((req) =>
          req.id === barterRequestId
            ? { ...req, status, needsReply: false, canAcceptReject: false, canCancel: canCancelRequest({ ...req, status }) }
            : req,
        ),
      );
      return { success: true };
    } catch (err) {
      logger.error("Failed to update barter status:", err);
      return { success: false, error: describeUpdateError(err) };
    } finally {
      setUpdating(null);
    }
  };

  const shown = sortNewestFirst(searchRequests(filterByTab(barterRequests, activeTab), searchQuery));

  return {
    barterRequests: shown,
    hasAny: barterRequests.length > 0,
    loading,
    error,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    clearFilters: () => {
      setActiveTab("all");
      setSearchQuery("");
    },
    updating,
    updateBarterStatus,
    retry: () => fetchBarterRequests(),
    refreshQuietly: () => fetchBarterRequests({ quiet: true }),
    counts: countRequests(barterRequests),
  };
}
