import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import ResultsPagination from "@/components/ui/ResultsPagination";
import AllOrdersLink from "./AllOrdersLink";
import FarmerOrdersHeader from "./FarmerOrdersHeader";
import FarmerOrdersTable from "./FarmerOrdersTable";
import { FarmerNoOrders, OrderNotFound } from "./NoOrders";
import { FARMER_COLUMNS } from "./OrderTableColumns";
import OrdersLoadError from "./OrdersLoadError";
import OrdersTableSkeleton from "./OrdersTableSkeleton";
import StatusFilterTabs from "./StatusFilterTabs";

/** Farmers see their incoming orders as a table inside the dashboard. */
export default function FarmerOrdersView({ list, role, sellerId }) {
  const results = () => {
    if (list.loading) {
      return <OrdersTableSkeleton columns={FARMER_COLUMNS} minWidthClass="min-w-[860px]" keyPrefix="farmer-orders-skeleton" />;
    }
    if (list.missing) return <OrderNotFound />;
    if (list.error) return null;
    if (list.shownOrders.length === 0) return <FarmerNoOrders statusFilter={list.statusFilter} />;
    return (
      <FarmerOrdersTable
        orders={list.shownOrders}
        role={role}
        sellerId={sellerId}
        openOrderId={list.routeOrderId}
        onUpdateStatus={list.updateStatus}
      />
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface text-foreground">
      <DashboardNavbar showSearch={false} />
      <main className="container flex-1 py-6 lg:py-8">
        <FarmerOrdersHeader total={list.pagination.total} statusFilter={list.statusFilter} single={list.single} />
        {list.single ? (
          <AllOrdersLink />
        ) : (
          <StatusFilterTabs value={list.statusFilter} onChange={list.chooseStatus} />
        )}
        <OrdersLoadError message={list.error} onRetry={list.retry} />

        <div aria-busy={list.loading}>{results()}</div>

        {!list.single && !list.loading && list.pagination.totalPages > 1 && (
          <ResultsPagination
            pagination={list.pagination}
            disabled={list.loading}
            onPrevious={() => list.goToPage(list.pagination.page - 1)}
            onNext={() => list.goToPage(list.pagination.page + 1)}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
