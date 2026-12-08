import { useEffect, useState } from "react";
import { listingsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  SIMILAR_FETCH_LIMIT,
  extractListing,
  getListingCategoryId,
  pickSimilarListings,
} from "@/lib/listingDetails";

/** The listing for this page, then a few others from its category. */
export const useListingDetails = (id) => {
  const [listing, setListing] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadSimilar = async (listingData) => {
      setSimilarLoading(true);
      try {
        const categoryId = getListingCategoryId(listingData);
        if (!categoryId) {
          setSimilarProducts([]);
          return;
        }
        const response = await listingsService.getListings({
          category: categoryId,
          limit: SIMILAR_FETCH_LIMIT,
        });
        setSimilarProducts(pickSimilarListings(response, id));
      } catch (err) {
        logger.error("Failed to fetch similar products:", err);
      } finally {
        setSimilarLoading(false);
      }
    };

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await listingsService.getListingById(id);
        if (cancelled) return;

        const extracted = extractListing(response);
        if (!extracted) {
          setError("Listing not found.");
          setListing(null);
          return;
        }

        setListing(extracted);
        await loadSimilar(extracted);
      } catch (err) {
        logger.error("Failed to fetch listing details:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load listing details.");
          setListing(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { listing, similarProducts, loading, similarLoading, error };
};
