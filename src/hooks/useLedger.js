import { useState, useMemo, useEffect, useCallback } from "react";
import { ordersService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import {
  EMPTY_FILTERS,
  countPages,
  describeDateRange,
  describeStatusFilter,
  fetchAllOrders,
  filterLedger,
  hasActiveFilters,
  pageOf,
  sumSales,
  summariseLedger,
  toLedgerEntry,
} from "@/lib/ledger";
import { downloadLedgerPdf } from "@/lib/ledgerPdf";

const LOAD_ERROR = "We couldn't load your sales. Check your connection and try again.";
const PDF_ERROR = "We couldn't create the PDF. Please try again.";

/** The farmer's orders as a searchable, filterable, paged ledger. */
export function useLedger() {
  const { user } = useAuth();
  const sellerId = user?.id;
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [preparingPdf, setPreparingPdf] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const orders = await fetchAllOrders(ordersService.getMyOrders);
      setTransactions(orders.map((order) => toLedgerEntry(order, sellerId)));
    } catch {
      setError(LOAD_ERROR);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const stats = useMemo(() => summariseLedger(transactions), [transactions]);
  const filtered = useMemo(() => filterLedger(transactions, filters), [transactions, filters]);
  const totalPages = countPages(filtered.length);
  const page = Math.min(currentPage, totalPages);
  const salesShown = sumSales(filtered);
  const formattedDateRange = describeDateRange(filters);

  const changeFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setCurrentPage(1);
  };

  const onDownloadPDF = async () => {
    setPdfError("");
    setPreparingPdf(true);
    try {
      await downloadLedgerPdf({
        entries: filtered,
        farmerName: user?.fullName,
        period: formattedDateRange,
        status: describeStatusFilter(filters.status),
        sales: salesShown,
      });
    } catch {
      setPdfError(PDF_ERROR);
    } finally {
      setPreparingPdf(false);
    }
  };

  return {
    stats,
    paginated: pageOf(filtered, page),
    filtered,
    totalPages,
    currentPage: page,
    setCurrentPage,
    salesShown,
    filters,
    searchQuery: filters.query,
    onSearch: (query) => changeFilter("query", query),
    onDateChange: changeFilter,
    onStatusChange: (status) => changeFilter("status", status),
    clearFilters,
    isFiltering: hasActiveFilters(filters),
    hasSales: transactions.length > 0,
    formattedDateRange,
    onDownloadPDF,
    pdfError,
    preparingPdf,
    loading,
    error,
    retry: fetchTransactions,
  };
}
