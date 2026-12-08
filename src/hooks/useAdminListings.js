import { useEffect, useMemo, useState } from "react";
import { listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  DEFAULT_PAGE_SIZE,
  EMPTY_LISTING_FILTERS,
  emptyPagination,
  getListingsPagination,
  normalizeAdminListings,
  toListingsQuery,
} from "@/lib/adminListings";

/** The admin listings page: its filters, the page it is on, and what the server sent back. */
export function useAdminListings() {
  const [filters, setFilters] = useState(EMPTY_LISTING_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(emptyPagination());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const query = useMemo(() => toListingsQuery(filters, page, limit), [filters, page, limit]);

  useEffect(() => {
    let cancelled = false;

    const fetchListings = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await listingsService.getListings(query);
        if (cancelled) return;
        const normalized = normalizeAdminListings(response?.listings);
        setListings(normalized);
        setPagination(getListingsPagination(response, query.page, query.limit, normalized.length));
      } catch (err) {
        logger.error("Failed to load listings:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load listings.");
          setListings([]);
          setPagination(emptyPagination(query.page, query.limit));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [query]);

  const setFilter = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }));

  const changePageSize = (size) => {
    setLimit(size);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_LISTING_FILTERS);
    setPage(1);
    setLimit(DEFAULT_PAGE_SIZE);
  };

  return {
    filters,
    setFilter,
    limit,
    changePageSize,
    applyFilters: () => setPage(1),
    clearFilters,
    listings,
    pagination,
    loading,
    error,
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(pagination.totalPages || 1, prev + 1)),
  };
}
