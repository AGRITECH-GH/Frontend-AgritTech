import LedgerToolbar from "@/components/ledger/LedgerToolbar";
import LedgerRow from "@/components/ledger/LedgerRow";
import LedgerPagination from "@/components/ledger/LedgerPagination";

const COLUMNS = ["Date", "Transaction Details", "Quantity", "Total Price", "Status"];

/**
 * TransactionsTable – searchable, date-filterable, paginated ledger table.
 */
const TransactionsTable = ({
  transactions,
  filtered,
  searchQuery,
  onSearch,
  dateRange,
  onDateChange,
  formattedDateRange,
  currentPage,
  totalPages,
  onPageChange,
}) => (
  <div className="rounded-2xl bg-white p-5 shadow-sm">
    <LedgerToolbar
      searchQuery={searchQuery}
      onSearch={onSearch}
      dateRange={dateRange}
      onDateChange={onDateChange}
      formattedDateRange={formattedDateRange}
    />

    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-border/60">
            {COLUMNS.map((column) => (
              <th
                key={column}
                className="pb-3 text-left text-[11px] font-semibold uppercase tracking-wide text-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="py-10 text-center text-sm text-muted">
                No transactions match your search.
              </td>
            </tr>
          ) : (
            transactions.map((entry, index) => <LedgerRow key={entry.id} entry={entry} index={index} />)
          )}
        </tbody>
      </table>
    </div>

    <LedgerPagination
      shownCount={transactions.length}
      totalCount={filtered.length}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
    />
  </div>
);

export default TransactionsTable;
