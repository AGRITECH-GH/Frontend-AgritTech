import { Link } from "react-router-dom";

/** Shaped like the profile while it loads, and announced as loading. */
export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading profile" className="animate-pulse space-y-6">
      <div className="flex items-center gap-4 rounded-3xl border border-border/60 bg-white p-6">
        <div className="h-20 w-20 rounded-full bg-gray-200" />
        <div className="space-y-2">
          <div className="h-6 w-48 rounded bg-gray-200" />
          <div className="h-4 w-32 rounded bg-gray-100" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 rounded-2xl border border-border/60 bg-white" />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-border/60 bg-white" />
    </div>
  );
}

/** There's no profile at this address. */
export function ProfileNotFound() {
  return (
    <div className="rounded-2xl border border-border/60 bg-white p-12 text-center">
      <h1 className="text-xl font-bold text-foreground">We couldn&apos;t find this profile</h1>
      <p className="mt-2 text-sm text-muted">The account may have been closed, or the link may be wrong.</p>
      <Link to="/marketplace" className="mt-5 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
        Browse the marketplace
      </Link>
    </div>
  );
}

/** The profile didn't load; it can be tried again. */
export function ProfileLoadError({ onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      <p>We couldn&apos;t load this profile. Check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg border border-red-200 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-100"
      >
        Try again
      </button>
    </div>
  );
}
