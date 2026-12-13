import LedgerToolbar from "@/components/ledger/LedgerToolbar";
import LedgerRow from "@/components/ledger/LedgerRow";
import LedgerEmpty from "@/components/ledger/LedgerEmpty";
import LedgerPagination from "@/components/ledger/LedgerPagination";

const COLUMNS = ["Date", "Items", "Quantity", "Amount", "Status"];

/** The farmer's orders: searchable, filterable by date and status, paged. */
const TransactionsTable = ({ ledger }) => (
  <div className="rounded-2xl bg-white p-5 shadow-sm">
    {ledger.hasSales && (
      <LedgerToolbar
        filters={ledger.filters}
        onSearch={ledger.onSearch}
        onDateChange={ledger.onDateChange}
        onStatusChange={ledger.onStatusChange}
        isFiltering={ledger.isFiltering}
        onClear={ledger.clearFilters}
      />
    )}

    {ledger.paginated.length === 0 ? (
      <LedgerEmpty hasSales={ledger.hasSales} onClear={ledger.clearFilters} />
    ) : (
      <>
        <table className="block w-full text-sm sm:table">
          <thead className="sr-only sm:not-sr-only sm:table-header-group">
            <tr className="border-b border-border/60">
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="pb-3 text-left text-[11px] font-semibold uppercase tracking-wide text-muted"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block divide-y divide-border/40 sm:table-row-group">
            {ledger.paginated.map((entry) => (
              <LedgerRow key={entry.id} entry={entry} />
            ))}
          </tbody>
        </table>

        <LedgerPagination
          shownCount={ledger.paginated.length}
          totalCount={ledger.filtered.length}
          currentPage={ledger.currentPage}
          totalPages={ledger.totalPages}
          onPageChange={ledger.setCurrentPage}
        />
      </>
    )}
  </div>
);

export default TransactionsTable;
