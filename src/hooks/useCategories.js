import { useEffect, useState } from "react";
import { categoriesService } from "@/lib";
import { logger } from "@/lib/logger";

/** Listing categories from the API. On failure the list stays empty. */
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoriesService.getCategories();
        setCategories(res.categories || []);
      } catch (err) {
        logger.error("Failed to fetch categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return { categories, loading };
};
