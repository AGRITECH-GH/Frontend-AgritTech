import AdminLayout from "@/components/admin/AdminLayout";
import AdminRevenueSkeleton from "@/components/admin/AdminRevenueSkeleton";
import OrdersToolbar from "@/components/admin/revenue/OrdersToolbar";
import OrdersTable from "@/components/admin/revenue/OrdersTable";
import OrdersPager from "@/components/admin/revenue/OrdersPager";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import { useAdminOrders } from "@/hooks/useAdminOrders";

const AdminRevenue = () => {
  const report = useAdminOrders();
  const nothingToShow = report.error && report.orders.length === 0;

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 rounded-2xl border border-border/60 bg-gradient-to-r from-emerald-50 to-white p-5 pl-12 shadow-sm lg:pl-5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted">
            Every order on FarmBridge. Revenue totals aren't available yet.
          </p>
        </div>

        {report.loading ? (
          <AdminRevenueSkeleton />
        ) : (
          <section className="mb-8 rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5">
            <OrdersToolbar
              statusFilter={report.statusFilter}
              onStatusChange={report.setStatusFilter}
              limit={report.orderLimit}
              onLimitChange={report.changeLimit}
            />

            <OrdersLoadError message={report.error} onRetry={report.retry} />

            {!nothingToShow && (
              <>
                <OrdersTable
                  orders={report.orders}
                  refreshing={report.refreshing}
                />
                <OrdersPager
                  pagination={report.pagination}
                  onPrevious={report.previousPage}
                  onNext={report.nextPage}
                />
              </>
            )}
          </section>
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminRevenue;
