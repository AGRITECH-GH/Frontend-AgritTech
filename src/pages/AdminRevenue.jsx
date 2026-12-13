import AdminLayout from "@/components/admin/AdminLayout";
import AdminRevenueSkeleton from "@/components/admin/AdminRevenueSkeleton";
import OrdersToolbar from "@/components/admin/revenue/OrdersToolbar";
import OrdersTable from "@/components/admin/revenue/OrdersTable";
import OrdersPager from "@/components/admin/revenue/OrdersPager";
import { useAdminOrders } from "@/hooks/useAdminOrders";

const AdminRevenue = () => {
  const report = useAdminOrders();

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {report.loading ? (
          <AdminRevenueSkeleton />
        ) : (
          <>
            <div className="mb-6 rounded-2xl border border-border/60 bg-gradient-to-r from-emerald-50 to-white p-5 pl-12 shadow-sm lg:pl-5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Revenue Reports</h1>
              <p className="mt-1 text-sm text-muted">
                Monitor order performance and review revenue data from admin endpoints.
              </p>
            </div>

            <section className="mb-8 rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5">
              <OrdersToolbar
                statusFilter={report.statusFilter}
                onStatusChange={report.setStatusFilter}
                limit={report.orderLimit}
                onLimitChange={report.changeLimit}
                onApply={report.applyFilter}
              />

              {report.error && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {report.error}
                </div>
              )}

              <OrdersTable orders={report.orders} />
              <OrdersPager pagination={report.pagination} onPrevious={report.previousPage} onNext={report.nextPage} />
            </section>
          </>
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminRevenue;
