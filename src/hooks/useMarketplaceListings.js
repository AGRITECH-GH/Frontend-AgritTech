import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  EMPTY_FILTERS,
  describePriceRangeProblem,
  emptyListingsPage,
  readListingsPage,
  sortListings,
  toListingsQuery,
  trimFilters,
} from "@/lib/marketplaceListings";

const sameFilters = (a, b) => Object.keys(EMPTY_FILTERS).every((key) => a[key] === b[key]);

/** Keeps the old object when nothing changed, so the listings aren't refetched. */
const replaceIfChanged = (next) => (prev) => (sameFilters(prev, next) ? prev : next);

const readUrl = (search) => {
  const params = new URLSearchParams(search);
  return { search: params.get("search") || "", category: params.get("category") || "" };
};

/**
 * The marketplace's listings and the filters behind them. Filters are drafted
 * in the sidebar and applied together; search and category also come from
 * the address (the navbar search and category links set them).
 */
export function useMarketplaceListings() {
  const location = useLocation();
  const navigate = useNavigate();

  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(() => ({
    ...EMPTY_FILTERS,
    category: readUrl(location.search).category,
  }));
  const [appliedSearch, setAppliedSearch] = useState(() => readUrl(location.search).search);
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [result, setResult] = useState(() => emptyListingsPage(1));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Follow the address when the navbar search or a category link changes it.
  useEffect(() => {
    const url = readUrl(location.search);
    setAppliedSearch(url.search);
    if (url.category) {
      setDraft((prev) => ({ ...prev, category: url.category }));
      setApplied((prev) => replaceIfChanged({ ...prev, category: url.category })(prev));
    }
    setPage(1);
  }, [location.search]);

  useEffect(() => {
    let cancelled = false;

    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await listingsService.getListings(
          toListingsQuery({ search: appliedSearch, filters: applied, page }),
        );
        if (!cancelled) setResult(readListingsPage(response, page));
      } catch (err) {
        logger.error("Failed to fetch marketplace listings:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load marketplace listings.");
          setResult(emptyListingsPage(page));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [appliedSearch, applied, page]);

  const listings = useMemo(() => sortListings(result.listings, sortBy), [result.listings, sortBy]);

  const setDraftField = (field, value) => setDraft((prev) => ({ ...prev, [field]: value }));

  const applyFilters = () => {
    const problem = describePriceRangeProblem(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setApplied(replaceIfChanged(trimFilters(draft)));
    setPage(1);
  };

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setSortBy("newest");
    setAppliedSearch("");
    setApplied(replaceIfChanged(EMPTY_FILTERS));
    setPage(1);
    navigate("/marketplace", { replace: true });
  };

  return {
    draft,
    setDraftField,
    sortBy,
    setSortBy,
    listings,
    pagination: result.pagination,
    loading,
    error,
    applyFilters,
    clearFilters,
    previousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    nextPage: () => setPage((prev) => Math.min(result.pagination.totalPages || 1, prev + 1)),
  };
}
