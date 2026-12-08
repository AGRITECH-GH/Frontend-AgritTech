import { Skeleton } from "@/components/ui/skeleton";

/** The listings while the first page loads: table rows on wide screens, cards below. */
export default function AdminListingsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="hidden rounded-2xl border border-border/60 bg-white shadow-sm xl:block">
        <div className="grid grid-cols-[2fr_1.4fr_1fr_1fr_1fr_1fr] gap-3 border-b border-border bg-surface/60 px-4 py-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-4 rounded-full" />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[2fr_1.4fr_1fr_1fr_1fr_1fr] items-center gap-3 border-b border-border/50 px-4 py-3 last:border-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-4 w-32 rounded-full" />
            </div>
            {Array.from({ length: 5 }).map((__, cell) => (
              <Skeleton key={cell} className="h-4 w-20 rounded-full" />
            ))}
          </div>
        ))}
      </div>
      <div className="space-y-3 xl:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
