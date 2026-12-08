import { useId, useState } from "react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { KYC_DOCUMENTS, hasAllKycDocuments, toKycFormData } from "@/lib/accountForms";
import SettingsCard from "./SettingsCard";
import StatusLabel from "./StatusLabel";
import StatusMessage from "./StatusMessage";

const KYC_STATUS_DISPLAY = {
  PENDING: { label: "Pending review", tone: "warning" },
  APPROVED: { label: "Approved", tone: "success" },
  REJECTED: { label: "Rejected", tone: "danger" },
};
const NOT_SUBMITTED = { label: "Not submitted", tone: "warning" };
const NO_DOCUMENTS = { nationalId: null, farmRegistration: null, businessCertificate: null };

const KycResubmitForm = ({ updateUser }) => {
  const fieldId = useId();
  const status = useActionStatus();
  const [documents, setDocuments] = useState(NO_DOCUMENTS);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!hasAllKycDocuments(documents)) {
      status.fail("All three documents are required.");
      return;
    }
    const response = await status.run(() => authService.resubmitKYC(toKycFormData(documents)), {
      successMessage: "KYC documents resubmitted successfully.",
      failureMessage: "Failed to resubmit KYC documents.",
    });
    if (!response) return;
    if (response.user) updateUser(response.user);
    setDocuments(NO_DOCUMENTS);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t border-border/60 pt-4">
      <p className="mb-4 text-sm font-medium text-gray-700">Resubmit Documents</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {KYC_DOCUMENTS.map(({ field, label }) => (
          <div key={field}>
            <label htmlFor={`${fieldId}-${field}`} className="mb-1.5 block text-xs font-medium text-gray-700">
              {label}
            </label>
            <input
              id={`${fieldId}-${field}`}
              type="file"
              accept="image/*,.pdf"
              onChange={(event) =>
                setDocuments((prev) => ({ ...prev, [field]: event.target.files?.[0] || null }))
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary/50"
            />
          </div>
        ))}
      </div>
      <button
        type="submit"
        disabled={status.loading || !hasAllKycDocuments(documents)}
        className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.loading ? "Submitting..." : "Resubmit KYC"}
      </button>
      <StatusMessage status={status} />
    </form>
  );
};

/** A farmer's KYC status, with a resubmit form after a rejection. */
const KycCard = ({ user, updateUser }) => {
  const kycStatus = user?.kycStatus;
  const display = KYC_STATUS_DISPLAY[kycStatus] || NOT_SUBMITTED;
  return (
    <SettingsCard>
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">KYC Verification</p>
          <StatusLabel tone={display.tone}>{display.label}</StatusLabel>
          {kycStatus === "REJECTED" && user?.kycRejectReason && (
            <p className="mt-2 text-sm text-red-600">Reason: {user.kycRejectReason}</p>
          )}
        </div>

        {kycStatus === "PENDING" && (
          <p className="mt-2 text-sm text-amber-700">
            Your documents are under review. Resubmission is available after a decision.
          </p>
        )}

        {kycStatus === "REJECTED" && <KycResubmitForm updateUser={updateUser} />}
      </div>
    </SettingsCard>
  );
};

export default KycCard;
