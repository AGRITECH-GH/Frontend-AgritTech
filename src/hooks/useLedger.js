import { useState, useMemo, useEffect, useCallback } from "react";
import { ordersService } from "@/lib";
import {
  countPages,
  describeDateRange,
  pageOf,
  readLedgerEntries,
  searchLedger,
  sumPrices,
  summariseLedger,
} from "@/lib/ledger";
import { downloadLedgerPdf } from "@/lib/ledgerPdf";

/** The farmer's orders as a searchable, paged ledger. */
export function useLedger() {
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTransactions(readLedgerEntries(await ordersService.getMyOrders({ limit: 100 })));
    } catch (err) {
      setError(err?.message || "Failed to load ledger entries");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const stats = useMemo(() => summariseLedger(transactions), [transactions]);
  const filtered = useMemo(() => searchLedger(transactions, searchQuery), [transactions, searchQuery]);
  const totalFiltered = sumPrices(filtered);
  const formattedDateRange = describeDateRange(dateRange);

  const onSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const onDateChange = (field, value) => {
    setDateRange((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const onDownloadPDF = () => downloadLedgerPdf({ entries: filtered, period: formattedDateRange, total: totalFiltered });

  return {
    stats,
    paginated: pageOf(filtered, currentPage),
    filtered,
    totalPages: countPages(filtered.length),
    currentPage,
    setCurrentPage,
    totalFiltered,
    searchQuery,
    onSearch,
    dateRange,
    onDateChange,
    formattedDateRange,
    onDownloadPDF,
    loading,
    error,
  };
}
