import { CheckCircle2, XCircle } from "lucide-react";

/** Rejection reason, then the approve / reject buttons, for a pending submission. */
const KycDecisionActions = ({ disabled, onApprove, onReject, rejectReason, onRejectReasonChange }) => (
  <>
    <div className="mt-6">
      <label
        htmlFor="kyc-reject-reason"
        className="mb-2 block text-sm font-medium text-foreground"
      >
        Rejection reason
      </label>
      <textarea
        id="kyc-reject-reason"
        value={rejectReason}
        onChange={(event) => onRejectReasonChange(event.target.value)}
        rows={4}
        aria-describedby="kyc-reject-reason-hint"
        placeholder="Explain what is missing or invalid before rejecting this submission."
        className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
      />
      <p id="kyc-reject-reason-hint" className="mt-1 text-xs text-muted">
        Required to reject. The farmer receives it in the rejection email.
      </p>
    </div>

    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={onApprove}
        disabled={disabled}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <CheckCircle2 className="h-4 w-4" />
        Approve KYC
      </button>

      <button
        type="button"
        onClick={onReject}
        disabled={disabled}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <XCircle className="h-4 w-4" />
        Reject KYC
      </button>
    </div>
  </>
);

export default KycDecisionActions;
