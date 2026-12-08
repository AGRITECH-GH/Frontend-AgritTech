import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { OrderRow } from "@/components/orders/OrderRow";
import BuyerOrdersHeader from "./BuyerOrdersHeader";
import { BuyerNoOrders } from "./NoOrders";
import { BUYER_COLUMNS } from "./OrderTableColumns";
import OrdersLoadError from "./OrdersLoadError";
import OrdersTableSkeleton from "./OrdersTableSkeleton";
import PaymentNotice from "./PaymentNotice";
import StatusFilterTabs from "./StatusFilterTabs";

/** Buyers (and other roles) see their orders as cards that open to their details. */
export default function BuyerOrdersView({ list, role, paymentNotice, onDismissPaymentNotice }) {
  const isBuyer = role === "BUYER";
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f1] text-foreground">
      <Navbar minimal />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <BuyerOrdersHeader isBuyer={isBuyer} />
        <StatusFilterTabs value={list.statusFilter} onChange={list.chooseStatus} count={list.orders.length} />
        <OrdersLoadError message={list.error} animated />
        <PaymentNotice notice={paymentNotice} onDismiss={onDismissPaymentNotice} />

        {list.loading && (
          <OrdersTableSkeleton columns={BUYER_COLUMNS} minWidthClass="min-w-[760px]" keyPrefix="buyer-orders-skeleton" />
        )}

        {!list.loading && list.shownOrders.length === 0 && (
          <BuyerNoOrders statusFilter={list.statusFilter} showMarketplaceLink={isBuyer} />
        )}

        {!list.loading && list.shownOrders.length > 0 && (
          <div className="space-y-3">
            {list.shownOrders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                onUpdateStatus={list.updateStatus}
                currentRole={role}
                forceOpen={list.routeOrderId === order.id}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
