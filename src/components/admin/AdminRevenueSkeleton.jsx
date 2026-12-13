import { Skeleton } from "@/components/ui/skeleton";

const COLUMN_WIDTHS = ["w-20", "w-28", "w-24", "w-16", "w-20", "w-20"];

/** The orders section's shape while the first page loads. */
export default function AdminRevenueSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading orders"
      className="mb-8 rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5"
    >
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Skeleton className="h-[58px] w-40 rounded-xl" />
        <Skeleton className="h-[58px] w-24 rounded-xl" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/50">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-6 gap-4 border-b border-border bg-surface/60 px-4 py-3">
            {COLUMN_WIDTHS.map((_, index) => (
              <Skeleton key={index} className="h-4 rounded-full" />
            ))}
          </div>
          {Array.from({ length: 6 }).map((_, row) => (
            <div
              key={row}
              className="grid grid-cols-6 gap-4 border-b border-border/40 px-4 py-3"
            >
              {COLUMN_WIDTHS.map((width, index) => (
                <Skeleton key={index} className={`h-4 ${width} rounded-full`} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <Skeleton className="h-4 w-36 rounded-full" />
      </div>
    </section>
  );
}
