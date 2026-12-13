import { useCallback, useEffect, useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  DEFAULT_PAGE_SIZE,
  EMPTY_FILTERS,
  extractUsers,
  getUsersPagination,
  normalizeUser,
  toUsersQuery,
} from "@/lib/adminUsers";

/**
 * One page of users for the applied filters. Changing a filter or the page
 * size starts again from page 1; `reload` fetches the current page again,
 * e.g. after an edit that may move someone out of the filtered list.
 * `pageSize` is where the page size starts, and where clearing returns it.
 */
export const useAdminUsers = ({ initialSearch = "", pageSize = DEFAULT_PAGE_SIZE } = {}) => {
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, search: initialSearch });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(pageSize);
  const [reloadToken, setReloadToken] = useState(0);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: pageSize,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await adminService.getAllUsers(toUsersQuery({ filters, page, limit }));
        if (cancelled) return;

        const normalizedUsers = extractUsers(response).map(normalizeUser);
        const nextPagination = getUsersPagination(response, page, limit, normalizedUsers.length);

        // Deleting the last user on the last page leaves it empty: step back.
        if (normalizedUsers.length === 0 && page > 1 && page > nextPagination.totalPages) {
          setPage(Math.max(1, nextPagination.totalPages));
          return;
        }

        setUsers(normalizedUsers);
        setPagination(nextPagination);
      } catch (err) {
        logger.error("Failed to load users:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load users.");
          setUsers([]);
          setPagination({ page, limit, total: 0, totalPages: 1 });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [filters, page, limit, reloadToken]);

  const setFilter = useCallback((name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }, []);

  const changePageSize = (size) => {
    setLimit(size);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
    setLimit(pageSize);
  };

  const previousPage = () => setPage((current) => Math.max(1, current - 1));
  const nextPage = () => setPage((current) => Math.min(pagination.totalPages || 1, current + 1));
  const reload = () => setReloadToken((current) => current + 1);

  const patchUser = (userId, changes) =>
    setUsers((current) => current.map((item) => (item.id === userId ? { ...item, ...changes } : item)));

  const removeUser = (userId) => {
    setUsers((current) => current.filter((item) => item.id !== userId));
    setPagination((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
  };

  return {
    filters,
    setFilter,
    limit,
    changePageSize,
    clearFilters,
    previousPage,
    nextPage,
    reload,
    users,
    pagination,
    loading,
    hasLoaded,
    error,
    patchUser,
    removeUser,
  };
};
