import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  EMPTY_PAGINATION,
  extractSubmissions,
  getPagination,
  normalizeSubmission,
  toQueueParams,
} from "@/lib/kycSubmissions";

const fetchQueue = (filters) => {
  const params = toQueueParams(filters);
  return filters.queue === "pending"
    ? adminService.getPendingKYCSubmissions(params)
    : adminService.getReviewedKYCSubmissions(params);
};

/** Keeps the current selection if it is still listed, else picks the first. */
const keepSelection = (submissions) => (current) => {
  if (submissions.length === 0) return null;
  if (current && submissions.some((item) => item.id === current)) return current;
  return submissions[0].id;
};

/**
 * The list of KYC submissions for the chosen queue, search and decision filter,
 * and which one is selected.
 */
export const useKycQueue = () => {
  const [queue, setQueue] = useState("pending");
  const [reviewedStatus, setReviewedStatus] = useState("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetchQueue({ queue, query, reviewedStatus, page });
        if (cancelled) return;

        const normalized = extractSubmissions(response).map(normalizeSubmission);
        setSubmissions(normalized);
        setPagination(getPagination(response));
        setSelectedId(keepSelection(normalized));
      } catch (err) {
        logger.error("Failed to load KYC submissions:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load KYC submissions.");
          setSubmissions([]);
          setSelectedId(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [query, reloadToken, queue, reviewedStatus, page]);

  const reload = () => setReloadToken((current) => current + 1);

  /** Changing what is listed starts again from the first page. */
  const fromFirstPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const refresh = () => {
    setRefreshing(true);
    reload();
  };

  /** After a decision: drop it from the pending list and open it in the history. */
  const showDecision = (userId, status) => {
    setSubmissions((current) => current.filter((item) => item.id !== userId));
    setPagination((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
    setQueue("reviewed");
    setReviewedStatus(status);
    setPage(1);
    setSelectedId(userId);
    reload();
  };

  const replaceSubmission = (submission) =>
    setSubmissions((current) =>
      current.map((item) => (item.id === submission.id ? submission : item)),
    );

  return {
    queue,
    selectQueue: fromFirstPage(setQueue),
    reviewedStatus,
    filterReviewed: fromFirstPage(setReviewedStatus),
    search: fromFirstPage(setQuery),
    page,
    goToPage: setPage,
    version: reloadToken,
    submissions,
    pagination,
    selectedId,
    select: setSelectedId,
    loading,
    refreshing,
    error,
    refresh,
    showDecision,
    replaceSubmission,
  };
};
