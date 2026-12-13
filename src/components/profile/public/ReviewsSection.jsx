import ProfileSection from "./ProfileSection";
import ReviewCard from "./ReviewCard";

/** The user's reviews, newest first, a page at a time. */
export default function ReviewsSection({ reviews, hasMore, loadingMore, moreError, onLoadMore }) {
  return (
    <ProfileSection id="profile-reviews" title="Reviews" isEmpty={reviews.length === 0} emptyMessage="No reviews yet.">
      <div className="space-y-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
      {moreError && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {moreError}
        </p>
      )}
      {hasMore && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="mt-4 w-full rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface disabled:opacity-70 sm:w-auto"
        >
          {loadingMore ? "Loading…" : "Show more reviews"}
        </button>
      )}
    </ProfileSection>
  );
}
