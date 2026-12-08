import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import FarmerOrdersHeader from "./FarmerOrdersHeader";
import FarmerOrdersTable from "./FarmerOrdersTable";
import { FarmerNoOrders } from "./NoOrders";
import { FARMER_COLUMNS } from "./OrderTableColumns";
import OrdersLoadError from "./OrdersLoadError";
import OrdersTableSkeleton from "./OrdersTableSkeleton";
import StatusFilterTabs from "./StatusFilterTabs";

/** Farmers see their incoming orders as a table inside the dashboard. */
export default function FarmerOrdersView({ list, role }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-foreground">
      <DashboardNavbar showSearch={false} />
      <main className="container flex-1 py-6 lg:py-8">
        <FarmerOrdersHeader total={list.orders.length} />
        <StatusFilterTabs value={list.statusFilter} onChange={list.chooseStatus} />
        <OrdersLoadError message={list.error} />

        {list.loading ? (
          <OrdersTableSkeleton columns={FARMER_COLUMNS} minWidthClass="min-w-[860px]" keyPrefix="farmer-orders-skeleton" />
        ) : list.shownOrders.length === 0 ? (
          <FarmerNoOrders statusFilter={list.statusFilter} />
        ) : (
          <FarmerOrdersTable
            orders={list.shownOrders}
            role={role}
            openOrderId={list.routeOrderId}
            onUpdateStatus={list.updateStatus}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
