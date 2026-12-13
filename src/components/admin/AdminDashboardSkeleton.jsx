import { Skeleton } from "@/components/ui/skeleton";

const AdminStatSkeleton = () => (
  <div className="relative flex flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-white px-5 py-5 shadow-sm">
    <Skeleton className="absolute -right-5 -top-5 h-20 w-20 rounded-full opacity-70" />
    <Skeleton className="relative h-12 w-12 shrink-0 rounded-xl" />
    <div className="relative min-w-0 flex-1 space-y-2">
      <Skeleton className="h-3 w-24 rounded-full" />
      <Skeleton className="h-8 w-24 rounded-xl" />
    </div>
  </div>
);

/** The figures, chart and regional card while they load. */
export default function AdminDashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading overview">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex-1">
            <AdminStatSkeleton />
          </div>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-56 rounded-full" />
            <Skeleton className="h-4 w-28 rounded-full" />
          </div>
          <Skeleton className="h-[200px] w-full rounded-2xl" />
        </section>

        <section className="overflow-hidden rounded-2xl shadow-sm">
          <Skeleton className="h-[280px] w-full" />
        </section>
      </div>
    </div>
  );
}

/** The users table's rows while a page loads. */
export const UserRowsSkeleton = () => (
  <div role="status" aria-label="Loading users" className="space-y-4 py-2">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-3 w-28 rounded-full" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
    ))}
  </div>
);
