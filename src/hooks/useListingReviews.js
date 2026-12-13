import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { describeDecisionError, describeReview, REVIEWS_CHANGED_EVENT, REVIEWS_LOAD_ERROR } from "@/lib/listingReviews";
import { logger } from "@/lib/logger";

const PAGE_SIZE = 10;
const HTTP_CONFLICT = 409;

/** One page of the listings waiting for an admin, and deciding on them. */
export function useListingReviews() {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decidingId, setDecidingId] = useState(null);
  const [decisionErrors, setDecisionErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await adminService.getListingsToReview({ page, limit: PAGE_SIZE });
        if (cancelled) return;
        setListings(response.listings.map(describeReview));
        setPagination(response.pagination);
        // Deciding the last listing on a page leaves that page empty
        const lastPage = Math.max(1, response.pagination.totalPages);
        if (page > lastPage) setPage(lastPage);
      } catch (err) {
        logger.error("Failed to load listing reviews:", err);
        if (!cancelled) setError(REVIEWS_LOAD_ERROR);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page, version]);

  const reload = () => setVersion((count) => count + 1);

  /** Runs a decision; resolves to whether it went through. */
  const decide = async (id, request) => {
    setDecidingId(id);
    setDecisionErrors({});
    try {
      await request();
      window.dispatchEvent(new CustomEvent(REVIEWS_CHANGED_EVENT));
      reload();
      return true;
    } catch (err) {
      logger.warn("Listing decision failed:", err);
      setDecisionErrors({ [id]: describeDecisionError(err) });
      // Show the version that has to be checked instead
      if (err?.status === HTTP_CONFLICT) reload();
      return false;
    } finally {
      setDecidingId(null);
    }
  };

  return {
    listings,
    pagination,
    loading,
    error,
    reload,
    decidingId,
    decisionErrors,
    previousPage: () => setPage((current) => current - 1),
    nextPage: () => setPage((current) => current + 1),
    approve: ({ id, updatedAt }) => decide(id, () => adminService.approveListing(id, updatedAt)),
    sendBack: ({ id }, reason) => decide(id, () => adminService.rejectListing(id, reason)),
  };
}
