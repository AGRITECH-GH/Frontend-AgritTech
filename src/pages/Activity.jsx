import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import ActivityFilters from "@/components/activity/ActivityFilters";
import ActivityRow from "@/components/activity/ActivityRow";
import ActivityListSkeleton from "@/components/activity/ActivityListSkeleton";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import { useActivityHistory } from "@/hooks/useActivityHistory";
import {
  ACTIVITY_LOAD_ERROR,
  MORE_ORDERS_ERROR,
  describeNoActivity,
  describePartialFailure,
  filterActivity,
  mergeActivity,
} from "@/lib/activityHistory";

const PartialFailure = ({ message, onRetry }) => (
  <div
    role="status"
    className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
  >
    <AlertCircle aria-hidden="true" size={18} className="shrink-0" />
    <span className="flex-1">{message}</span>
    <button
      type="button"
      onClick={onRetry}
      className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
    >
      Try again
    </button>
  </div>
);

const LoadMoreOrders = ({ history }) => (
  <div className="border-t border-border px-6 py-4 text-center">
    {history.moreFailed && (
      <p role="alert" className="mb-2 text-sm text-red-700">
        {MORE_ORDERS_ERROR}
      </p>
    )}
    <button
      type="button"
      onClick={history.loadMoreOrders}
      disabled={history.loadingMore}
      className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface disabled:opacity-60"
    >
      {history.loadingMore ? "Loading…" : "Load older orders"}
    </button>
  </div>
);

const Activity = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const history = useActivityHistory();

  const items = filterActivity(
    mergeActivity(
      history.orderEvents,
      history.barterEvents,
      history.hasMoreOrders,
    ),
    activeFilter,
  );
  const showLoadMore = history.hasMoreOrders && activeFilter !== "barter";
  const partialFailure = history.failed
    ? null
    : describePartialFailure(history);

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      <main className="container py-6 lg:py-8">
        <Link
          to="/farmer/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to dashboard
        </Link>

        <h1 className="mb-1 text-2xl font-bold text-foreground">
          Activity history
        </h1>
        <p className="mb-6 text-sm text-muted">
          Your orders and barter offers, newest first.
        </p>

        <ActivityFilters
          counts={{
            order: history.ordersFailed ? null : history.ordersTotal,
            barter: history.barterFailed ? null : history.barterEvents.length,
          }}
          activeFilter={activeFilter}
          onChange={setActiveFilter}
        />

        {!history.loading && history.failed && (
          <OrdersLoadError
            message={ACTIVITY_LOAD_ERROR}
            onRetry={history.retry}
          />
        )}
        {!history.loading && partialFailure && (
          <PartialFailure message={partialFailure} onRetry={history.retry} />
        )}

        {(history.loading || !history.failed) && (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {history.loading ? (
              <ActivityListSkeleton />
            ) : items.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted">
                {describeNoActivity(activeFilter)}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.id}>
                    <ActivityRow item={item} />
                  </li>
                ))}
              </ul>
            )}
            {!history.loading && showLoadMore && (
              <LoadMoreOrders history={history} />
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Activity;
