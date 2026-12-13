import Skeleton from "@/components/ui/skeleton";

/** The list's shape while the history loads. */
const ActivityListSkeleton = () => (
  <div className="divide-y divide-border px-6 py-2">
    {[...Array(6)].map((_, idx) => (
      <div
        key={`activity-skeleton-${idx}`}
        className="flex items-start gap-4 py-5"
      >
        <Skeleton className="mt-0.5 h-9 w-9 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="w-20 space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
    ))}
  </div>
);

export default ActivityListSkeleton;
