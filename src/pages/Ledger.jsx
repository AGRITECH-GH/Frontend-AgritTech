import { useLedger } from "@/hooks/useLedger";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import LedgerHeader from "@/components/ledger/LedgerHeader";
import LedgerStatCard from "@/components/ledger/LedgerStatCard";
import TransactionsTable from "@/components/ledger/TransactionsTable";
import FilteredTotal from "@/components/ledger/FilteredTotal";
import LedgerSkeleton from "@/components/ledger/LedgerSkeleton";
import Footer from "@/components/Footer";

const Ledger = () => {
  const ledger = useLedger();

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      {ledger.loading ? (
        <LedgerSkeleton />
      ) : (
        <main className="container py-6 lg:py-8">
          <LedgerHeader onDownloadPDF={ledger.onDownloadPDF} />

          <div className="mb-6 flex flex-col gap-4 sm:flex-row">
            {ledger.stats.map((stat) => (
              <LedgerStatCard key={stat.id} label={stat.label} value={stat.value} icon={stat.icon} />
            ))}
          </div>

          <TransactionsTable
            transactions={ledger.paginated}
            filtered={ledger.filtered}
            searchQuery={ledger.searchQuery}
            onSearch={ledger.onSearch}
            dateRange={ledger.dateRange}
            onDateChange={ledger.onDateChange}
            formattedDateRange={ledger.formattedDateRange}
            currentPage={ledger.currentPage}
            totalPages={ledger.totalPages}
            onPageChange={ledger.setCurrentPage}
          />

          <FilteredTotal total={ledger.totalFiltered} />
        </main>
      )}

      <Footer />
    </div>
  );
};

export default Ledger;
