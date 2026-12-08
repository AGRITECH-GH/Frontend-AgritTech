import { BadgeCheck, ShieldAlert } from "lucide-react";
import { formatDateTime, getStatusBadgeClass, getStatusLabel } from "@/lib/kycSubmissions";

const Fact = ({ label, children }) => (
  <div>
    <p className="font-medium text-foreground">{label}</p>
    <p>{children}</p>
  </div>
);

/** The selected farmer's status, contact facts and whatever actions apply. */
const KycSubmissionDetails = ({ submission, children }) => {
  const StatusIcon = submission.kycStatus === "APPROVED" ? BadgeCheck : ShieldAlert;

  return (
    <div className="rounded-3xl border border-border/60 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${getStatusBadgeClass(
              submission.kycStatus,
            )}`}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            {getStatusLabel(submission.kycStatus)}
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-foreground">
            {submission.fullName}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {submission.email}
          </p>
        </div>

        <div className="grid gap-2 text-sm text-muted sm:grid-cols-2">
          <Fact label="Phone">{submission.phoneNumber}</Fact>
          <Fact label="Region">{submission.region}</Fact>
          <Fact label="Submitted">{formatDateTime(submission.kycSubmittedAt)}</Fact>
          <Fact label="Last email">
            {submission.kycEmailLastSentAt ? formatDateTime(submission.kycEmailLastSentAt) : "Not sent yet"}
          </Fact>
        </div>
      </div>

      {children}
    </div>
  );
};

export default KycSubmissionDetails;
