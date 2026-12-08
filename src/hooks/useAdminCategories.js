import { useCallback, useEffect, useState } from "react";
import { adminService } from "@/lib";
import { extractCategories } from "@/lib/categories";

/** Every category, as the admin endpoint returns them, with a way to reload. */
export function useAdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminService.getCategories();
        if (!cancelled) setCategories(extractCategories(response));
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to fetch categories.");
          setCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    const refreshed = await adminService.getCategories();
    setCategories(extractCategories(refreshed));
  }, []);

  return { categories, loading, error, refresh };
}
