import { Skeleton } from "@/components/ui/skeleton";

const SetupSkeleton = () => (
  <div role="status" aria-label="Loading your account setup" className="space-y-4">
    <Skeleton className="h-7 w-3/4 rounded-full" />
    <Skeleton className="h-4 w-full rounded-full" />
    <Skeleton className="h-4 w-2/3 rounded-full" />
    {[0, 1, 2].map((row) => (
      <div key={row} className="space-y-2 pt-2">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    ))}
  </div>
);

export default SetupSkeleton;
