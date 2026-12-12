import { Star } from "lucide-react";
import { formatProfileDate } from "@/lib/publicProfile";

export default function ReviewCard({ review }) {
  return (
    <article className="rounded-xl border border-border/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{review.reviewer?.fullName || "Anonymous"}</p>
        <p className="text-xs text-muted">{formatProfileDate(review.createdAt)}</p>
      </div>
      <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-amber-600">
        <Star className="h-4 w-4" />
        {Number(review.rating || 0).toFixed(1)}
      </p>
      <p className="mt-2 text-sm text-foreground/90">{review.comment || "No comment provided."}</p>
    </article>
  );
}
