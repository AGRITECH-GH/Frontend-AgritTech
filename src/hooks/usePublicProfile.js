import { useEffect, useState } from "react";
import { profileService } from "@/lib";
import { logger } from "@/lib/logger";
import { PROFILE_REVIEWS_PAGE_SIZE, readPublicProfile } from "@/lib/publicProfile";

const loadReviews = (userId, page) =>
  profileService.getPublicReviews(userId, { page, limit: PROFILE_REVIEWS_PAGE_SIZE });

/**
 * Loads a user's public profile and their first page of reviews together;
 * more reviews load a page at a time.
 * status: "loading" | "ready" | "notFound" | "failed".
 */
export function usePublicProfile(userId) {
  const [status, setStatus] = useState("loading");
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setStatus("loading");
      const results = await Promise.allSettled([profileService.getPublicProfile(userId), loadReviews(userId, 1)]);
      if (cancelled) return;
      const loaded = readPublicProfile(...results);
      if (loaded.failed) logger.error("Failed to load public profile:", results[0].reason);
      if (loaded.notFound) setStatus("notFound");
      else if (loaded.failed) setStatus("failed");
      else {
        setData(loaded);
        setReviewPage(1);
        setMoreError("");
        setStatus("ready");
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const loadMoreReviews = async () => {
    const next = reviewPage + 1;
    setLoadingMore(true);
    setMoreError("");
    try {
      const response = await loadReviews(userId, next);
      const more = Array.isArray(response?.reviews) ? response.reviews : [];
      setData((prev) => ({ ...prev, reviews: [...prev.reviews, ...more] }));
      setReviewPage(next);
    } catch (err) {
      logger.error("Failed to load more reviews:", err);
      setMoreError("We couldn't load more reviews. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return {
    status,
    retry: () => setAttempt((n) => n + 1),
    profile: data?.profile || null,
    stats: data?.stats || null,
    portfolio: data?.portfolio || [],
    reviews: data?.reviews || [],
    hasMoreReviews: Boolean(data) && reviewPage < data.reviewPages,
    loadingMore,
    moreError,
    loadMoreReviews,
  };
}
