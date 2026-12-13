import { useLedger } from "@/hooks/useLedger";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import LedgerHeader from "@/components/ledger/LedgerHeader";
import LedgerStatCard from "@/components/ledger/LedgerStatCard";
import TransactionsTable from "@/components/ledger/TransactionsTable";
import FilteredTotal from "@/components/ledger/FilteredTotal";
import LedgerSkeleton from "@/components/ledger/LedgerSkeleton";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import Footer from "@/components/Footer";

const LedgerBody = ({ ledger }) => {
  if (ledger.error) return <OrdersLoadError message={ledger.error} onRetry={ledger.retry} />;

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        {ledger.stats.map((stat) => (
          <LedgerStatCard key={stat.id} label={stat.label} value={stat.value} icon={stat.icon} />
        ))}
      </div>

      <TransactionsTable ledger={ledger} />

      {ledger.hasSales && <FilteredTotal total={ledger.salesShown} />}
    </>
  );
};

const Ledger = () => {
  const ledger = useLedger();

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      {ledger.loading ? (
        <LedgerSkeleton />
      ) : (
        <main className="container py-6 lg:py-8">
          <LedgerHeader
            onDownloadPDF={ledger.onDownloadPDF}
            canDownload={ledger.filtered.length > 0}
            preparing={ledger.preparingPdf}
            pdfError={ledger.pdfError}
          />
          <LedgerBody ledger={ledger} />
        </main>
      )}

      <Footer />
    </div>
  );
};

export default Ledger;
