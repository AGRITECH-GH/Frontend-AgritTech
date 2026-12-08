import Skeleton from "@/components/ui/skeleton";

/** Placeholder cards shaped like the buyer's order cards while they load. */
export default function OrderCardsSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[...Array(4)].map((_, idx) => (
        <div
          key={`order-card-skeleton-${idx}`}
          className="flex items-center gap-4 rounded-2xl border border-border/60 bg-white px-5 py-4 shadow-sm"
        >
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-3 w-10" />
          </div>
        </div>
      ))}
    </div>
  );
}
