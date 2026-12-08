import { useCallback, useEffect, useState } from "react";
import { barterService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { getIdentifier } from "@/lib/dashboardUtils";
import { logger } from "@/lib/logger";
import {
  countRequests,
  filterByTab,
  normalizeBarterRequests,
  searchRequests,
  sortNewestFirst,
} from "@/lib/barterProposals";

/**
 * useBarterProposals – manage barter requests and status updates
 */
export function useBarterProposals() {
  const { user } = useAuth();
  const [barterRequests, setBarterRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updating, setUpdating] = useState(null); // Track which request is being updated

  const currentUserId = getIdentifier(user) ? String(getIdentifier(user)) : null;

  const fetchBarterRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await barterService.getBarterRequests();
      setBarterRequests(normalizeBarterRequests(response, currentUserId));
    } catch (err) {
      logger.error("Failed to fetch barter requests:", err);
      setError(err.message || "Unable to load barter requests.");
      setBarterRequests([]);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    fetchBarterRequests();
  }, [fetchBarterRequests]);

  // Update barter status (accept/reject/cancel)
  const updateBarterStatus = async (barterRequestId, newStatus) => {
    setUpdating(barterRequestId);
    try {
      await barterService.updateBarterStatus(barterRequestId, { status: newStatus.toUpperCase() });
      setBarterRequests((prev) =>
        prev.map((req) => (req.id === barterRequestId ? { ...req, status: newStatus.toLowerCase() } : req)),
      );
      return { success: true };
    } catch (err) {
      logger.error("Failed to update barter status:", err);
      return { success: false, error: err.message || "Failed to update request status." };
    } finally {
      setUpdating(null);
    }
  };

  return {
    barterRequests: sortNewestFirst(searchRequests(filterByTab(barterRequests, activeTab), searchQuery)),
    loading,
    error,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    updating,
    updateBarterStatus,
    refreshBarterRequests: fetchBarterRequests,
    stats: countRequests(barterRequests),
  };
}
