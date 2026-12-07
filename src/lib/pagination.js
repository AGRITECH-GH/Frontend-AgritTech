/** Page numbers a pager shows: first, last, and the current page's neighbours, ascending. */
export const getVisiblePageNumbers = (currentPage, totalPages) => {
  const candidates = [1, totalPages, currentPage - 1, currentPage, currentPage + 1];
  const inRange = candidates.filter((page) => page >= 1 && page <= totalPages);
  return [...new Set(inRange)].sort((a, b) => a - b);
};
