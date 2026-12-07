import { Skeleton } from "@/components/ui/skeleton";

const OrdersHeaderSkeleton = ({ showAction = true }) => (
  <section className="mb-6 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-7 w-36 rounded-xl" />
          <Skeleton className="h-4 w-[86%] max-w-48 rounded-full" />
        </div>
      </div>
      {showAction ? <Skeleton className="h-10 w-28 rounded-xl" /> : null}
    </div>
  </section>
);

export function OrdersBuyerSkeleton({ showHeader = true, showFilters = true }) {
  return (
    <>
      {showHeader ? <OrdersHeaderSkeleton /> : null}
      {showFilters ? (
        <div className="mb-5 flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      ) : null}
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border/60 bg-white px-5 py-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-32 rounded-full" />
                <Skeleton className="h-3 w-24 rounded-full" />
              </div>
              <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
              <div className="space-y-2 text-right">
                <Skeleton className="h-4 w-20 rounded-full" />
                <Skeleton className="h-3 w-14 rounded-full" />
              </div>
              <Skeleton className="hidden h-5 w-5 rounded-full sm:block" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
