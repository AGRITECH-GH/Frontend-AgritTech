import { KYC_DOCUMENT_FIELDS } from "@/lib/kycSubmissions";
import DocumentPreview from "./DocumentPreview";

const [NATIONAL_ID, FARM_REGISTRATION, BUSINESS_CERTIFICATE] = KYC_DOCUMENT_FIELDS;

const DocumentsSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-2">
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={`doc-skeleton-${index}`}
        className="h-80 animate-pulse rounded-3xl bg-surface"
      />
    ))}
  </div>
);

const preview = (submission, field) => (
  <DocumentPreview title={field.title} url={submission[field.key]} />
);

/** The three KYC documents; the business certificate spans the full width. */
const KycDocuments = ({ submission, loading }) => {
  if (loading) return <DocumentsSkeleton />;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {preview(submission, NATIONAL_ID)}
      {preview(submission, FARM_REGISTRATION)}
      <div className="lg:col-span-2">
        {preview(submission, BUSINESS_CERTIFICATE)}
      </div>
    </div>
  );
};

export default KycDocuments;
