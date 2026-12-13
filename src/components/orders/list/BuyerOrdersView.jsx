import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import Footer from "@/components/Footer";
import ResultsPagination from "@/components/ui/ResultsPagination";
import { OrderRow } from "@/components/orders/OrderRow";
import AllOrdersLink from "./AllOrdersLink";
import BuyerOrdersHeader from "./BuyerOrdersHeader";
import { BuyerNoOrders, OrderNotFound } from "./NoOrders";
import OrderCardsSkeleton from "./OrderCardsSkeleton";
import OrdersLoadError from "./OrdersLoadError";
import PaymentNotice from "./PaymentNotice";
import StatusFilterTabs from "./StatusFilterTabs";

/** Buyers (and other roles) see their orders as cards that open to their details. */
export default function BuyerOrdersView({ list, role, paymentNotice, onDismissPaymentNotice }) {
  const isBuyer = role === "BUYER";

  const results = () => {
    if (list.loading) return <OrderCardsSkeleton />;
    if (list.missing) return <OrderNotFound />;
    if (list.error) return null;
    if (list.shownOrders.length === 0) {
      return <BuyerNoOrders statusFilter={list.statusFilter} showMarketplaceLink={isBuyer} />;
    }
    return (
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
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f1] text-foreground">
      <MarketplaceNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <BuyerOrdersHeader isBuyer={isBuyer} />
        {list.single ? (
          <AllOrdersLink />
        ) : (
          <StatusFilterTabs
            value={list.statusFilter}
            onChange={list.chooseStatus}
            count={list.loading ? 0 : list.pagination.total}
          />
        )}
        <OrdersLoadError message={list.error} onRetry={list.retry} />
        <PaymentNotice notice={paymentNotice} onDismiss={onDismissPaymentNotice} />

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
