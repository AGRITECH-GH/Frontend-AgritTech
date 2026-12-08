import { useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import { describeSubmittedToday, extractSubmissions, getPagination } from "@/lib/kycSubmissions";

/** Newest pending submissions fetched to count today's arrivals. */
const TODAY_SAMPLE_SIZE = 50;

const UNKNOWN = { pending: "–", submittedToday: "–", approved: "–", rejected: "–" };

const totalOf = (response) => getPagination(response).total;

/**
 * Whole-queue totals for the summary cards, independent of search and paging.
 * Reloads whenever `version` changes (refresh, or after a decision).
 */
export const useKycCounts = (version) => {
  const [counts, setCounts] = useState(UNKNOWN);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [pending, approved, rejected] = await Promise.all([
          adminService.getPendingKYCSubmissions({ page: 1, limit: TODAY_SAMPLE_SIZE }),
          adminService.getReviewedKYCSubmissions({ status: "APPROVED", page: 1, limit: 1 }),
          adminService.getReviewedKYCSubmissions({ status: "REJECTED", page: 1, limit: 1 }),
        ]);
        if (cancelled) return;

        setCounts({
          pending: totalOf(pending),
          submittedToday: describeSubmittedToday(extractSubmissions(pending), totalOf(pending)),
          approved: totalOf(approved),
          rejected: totalOf(rejected),
        });
      } catch (err) {
        logger.error("Failed to load KYC counts:", err);
        if (!cancelled) setCounts(UNKNOWN);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [version]);

  return counts;
};
