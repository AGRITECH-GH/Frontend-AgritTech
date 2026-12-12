import { Star } from "lucide-react";
import { formatProfileDate } from "@/lib/publicProfile";

export default function ReviewCard({ review }) {
  const rating = Number(review.rating || 0).toFixed(1);
  return (
    <article className="rounded-xl border border-border/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{review.reviewer?.fullName || "A FarmBridge user"}</p>
        <p className="shrink-0 text-xs text-muted">{formatProfileDate(review.createdAt)}</p>
      </div>
      <p
        className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-amber-600"
        aria-label={`Rated ${rating} out of 5`}
      >
        <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
        {rating}
      </p>
      {review.comment && <p className="mt-2 text-sm text-foreground/90">{review.comment}</p>}
    </article>
  );
}
