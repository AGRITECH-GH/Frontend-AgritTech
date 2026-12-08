import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  EMPTY_FILTERS,
  countActiveFilters,
  describePriceRangeProblem,
  emptyListingsPage,
  readListingsPage,
  readMarketplaceParams,
  sortListings,
  toListingsQuery,
  toMarketplaceSearch,
  trimFilters,
} from "@/lib/marketplaceListings";

const LOAD_FAILED = "We couldn't load listings. Check your connection and try again.";

/**
 * The marketplace's listings and the filters behind them. The address holds
 * the search, filters, page and sort, so a view survives a refresh, the Back
 * button and sharing. Filters are drafted in the sidebar and applied together.
 */
export function useMarketplaceListings() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = useMemo(() => readMarketplaceParams(location.search), [location.search]);
  const appliedKey = JSON.stringify(view.filters);

  // The sidebar's draft follows the address whenever the applied filters change.
  const [draft, setDraft] = useState(view.filters);
  const [draftFor, setDraftFor] = useState(appliedKey);
  const [priceError, setPriceError] = useState("");
  if (draftFor !== appliedKey) {
    setDraftFor(appliedKey);
    setDraft(view.filters);
    setPriceError("");
  }

  const [result, setResult] = useState(() => emptyListingsPage(view.page));
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const queryKey = JSON.stringify(toListingsQuery(view));

  useEffect(() => {
    let cancelled = false;

    const fetchListings = async () => {
      setLoading(true);
      setLoadError("");
      const query = JSON.parse(queryKey);
      try {
        const response = await listingsService.getListings(query);
        if (!cancelled) setResult(readListingsPage(response, query.page));
      } catch (err) {
        logger.error("Failed to fetch marketplace listings:", err);
        if (!cancelled) {
          setLoadError(LOAD_FAILED);
          setResult(emptyListingsPage(query.page));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    };

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [queryKey, attempt]);

  const listings = useMemo(() => sortListings(result.listings, view.sort), [result.listings, view.sort]);

  const show = (next) =>
    navigate({ pathname: "/marketplace", search: toMarketplaceSearch({ ...view, ...next }) });

  const setDraftField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (field === "minPrice" || field === "maxPrice") setPriceError("");
  };

  const applyFilters = () => {
    const problem = describePriceRangeProblem(draft);
    if (problem) {
      setPriceError(problem);
      return;
    }
    show({ filters: trimFilters(draft), page: 1 });
  };

  const totalPages = result.pagination.totalPages || 1;

  return {
    search: view.search,
    filters: view.filters,
    isFiltered: Boolean(view.search) || countActiveFilters(view.filters) > 0,
    draft,
    setDraftField,
    priceError,
    sortBy: view.sort,
    setSortBy: (sort) => show({ sort }),
    listings,
    pagination: result.pagination,
    loading,
    hasLoaded,
    loadError,
    retry: () => setAttempt((count) => count + 1),
    applyFilters,
    chooseCategory: (category) => show({ filters: { ...view.filters, category }, page: 1 }),
    clearFilters: () => show({ search: "", filters: EMPTY_FILTERS, page: 1, sort: "newest" }),
    clearSearch: () => show({ search: "", page: 1 }),
    goToPage: (page) => show({ page: Math.min(Math.max(1, page), totalPages) }),
  };
}
