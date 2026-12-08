import { CheckCircle2, Clock3 } from "lucide-react";
import { KYC_QUEUES } from "@/lib/kycSubmissions";
import KycSubmissionListItem from "./KycSubmissionListItem";
import KycListPagination from "./KycListPagination";

const ListSkeleton = () => (
  <div className="space-y-3 p-5">
    {Array.from({ length: 4 }).map((_, index) => (
      <div
        key={`kyc-skeleton-${index}`}
        className="h-24 animate-pulse rounded-2xl bg-surface"
      />
    ))}
  </div>
);

const EmptyQueue = ({ title, description }) => (
  <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
    <CheckCircle2 className="h-10 w-10 text-green-600" />
    <div>
      <p className="text-base font-semibold text-foreground">
        {title}
      </p>
      <p className="mt-1 text-sm text-muted">
        {description}
      </p>
    </div>
  </div>
);

/** The farmers in the chosen queue. */
const KycSubmissionList = ({ queue, submissions, loading, selectedId, onSelect, pagination, page, onPageChange }) => {
  const details = KYC_QUEUES[queue];

  return (
    <section className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
      <div className="border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
            {details.heading}
          </h2>
        </div>
      </div>

      {loading ? (
        <ListSkeleton />
      ) : submissions.length === 0 ? (
        <EmptyQueue title={details.emptyTitle} description={details.emptyDescription} />
      ) : (
        <div className="max-h-[72vh] space-y-3 overflow-y-auto p-4">
          {submissions.map((submission) => (
            <KycSubmissionListItem
              key={submission.id}
              submission={submission}
              isSelected={submission.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      {!loading ? (
        <KycListPagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={onPageChange}
        />
      ) : null}
    </section>
  );
};

export default KycSubmissionList;
