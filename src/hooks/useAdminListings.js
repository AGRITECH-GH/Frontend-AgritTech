import { useEffect, useMemo, useState } from "react";
import { listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  DEFAULT_PAGE_SIZE,
  EMPTY_LISTING_FILTERS,
  describeListingsLoadError,
  describePriceProblem,
  emptyPagination,
  getListingsPagination,
  hasActiveFilters,
  normalizeAdminListings,
  toListingsQuery,
} from "@/lib/adminListings";

/** How long typing must pause before the list reloads. */
export const TYPING_DELAY_MS = 300;

/**
 * The admin listings page: its filters, the page it is on, and what the
 * server sent back. Typed filters wait for a pause; choices apply at once.
 * The last results stay on screen while the next ones load. `initialLocation`
 * starts the list filtered to one place, e.g. from the overview's region card.
 */
export function useAdminListings({ initialLocation = "" } = {}) {
  const [filters, setFilters] = useState({ ...EMPTY_LISTING_FILTERS, location: initialLocation });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [attempt, setAttempt] = useState(0);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(emptyPagination());
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The filters as of the last pause in typing. Clearing skips the wait.
  const [typed, setTyped] = useState(filters);
  useEffect(() => {
    const timer = setTimeout(() => setTyped(filters), TYPING_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filters]);

  const { search, location, minPrice, maxPrice } = typed;
  const { category, listingType } = filters;
  const query = useMemo(
    () => toListingsQuery({ search, location, minPrice, maxPrice, category, listingType }, page, limit),
    [search, location, minPrice, maxPrice, category, listingType, page, limit],
  );

  useEffect(() => {
    let cancelled = false;

    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await listingsService.getListings(query);
        if (cancelled) return;
        const normalized = normalizeAdminListings(response?.listings);
        setListings(normalized);
        setPagination(getListingsPagination(response, query.page, query.limit, normalized.length));
        setLoaded(true);
      } catch (err) {
        logger.error("Failed to load listings:", err);
        if (!cancelled) {
          setError(describeListingsLoadError(err));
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
  }, [query, attempt]);

  const setFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  };

  const changePageSize = (size) => {
    setLimit(size);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_LISTING_FILTERS);
    setTyped(EMPTY_LISTING_FILTERS);
    setPage(1);
  };

  return {
    filters,
    setFilter,
    priceProblem: describePriceProblem(filters),
    filtered: hasActiveFilters(filters),
    clearFilters,
    limit,
    changePageSize,
    listings,
    pagination,
    loaded,
    loading,
    error,
    retry: () => setAttempt((n) => n + 1),
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(pagination.totalPages || 1, prev + 1)),
  };
}
