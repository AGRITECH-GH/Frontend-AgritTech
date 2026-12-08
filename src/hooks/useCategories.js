import { useEffect, useState } from "react";
import { categoriesService } from "@/lib";
import { extractCategories } from "@/lib/categories";
import { logger } from "@/lib/logger";

/** Listing categories from the API. On failure the list stays empty. */
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchCategories = async () => {
      try {
        const res = await categoriesService.getCategories();
        if (!cancelled) setCategories(extractCategories(res));
      } catch (err) {
        logger.error("Failed to fetch categories:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading };
};
