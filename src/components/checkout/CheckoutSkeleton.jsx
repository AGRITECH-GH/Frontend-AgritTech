import { Skeleton } from "@/components/ui/skeleton";

const Card = ({ children }) => (
  <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">{children}</div>
);

/** The checkout layout while the cart loads. */
const CheckoutSkeleton = () => (
  <div role="status" aria-label="Loading your cart" className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
    <div className="min-w-0 space-y-5">
      <Card>
        <Skeleton className="mb-4 h-5 w-28 rounded-full" />
        <Skeleton className="mb-2 h-4 w-32 rounded-full" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="mb-2 mt-4 h-4 w-40 rounded-full" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </Card>
      <Card>
        <Skeleton className="mb-4 h-5 w-36 rounded-full" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </Card>
    </div>
    <div className="min-w-0 space-y-4">
      <Card>
        <Skeleton className="mb-4 h-5 w-32 rounded-full" />
        {[0, 1].map((row) => (
          <div key={row} className="mb-3 flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4 rounded-full" />
              <Skeleton className="h-3 w-1/2 rounded-full" />
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <Skeleton className="mb-4 h-6 w-full rounded-full" />
        <Skeleton className="h-10 w-full rounded-full" />
      </Card>
    </div>
  </div>
);

export default CheckoutSkeleton;
