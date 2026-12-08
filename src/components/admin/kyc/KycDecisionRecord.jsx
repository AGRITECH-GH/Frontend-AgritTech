import { RefreshCw } from "lucide-react";

/** Resend button for a decided submission, and the reason if it was rejected. */
const KycDecisionRecord = ({ submission, disabled, onResend }) => (
  <div className="mt-6 space-y-4">
    <button
      type="button"
      onClick={onResend}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold text-foreground shadow-sm hover:bg-surface disabled:cursor-not-allowed disabled:opacity-70"
    >
      <RefreshCw className="h-4 w-4" />
      Resend decision email
    </button>

    {submission.kycStatus === "REJECTED" ? (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-semibold">Admin rejection reason</p>
        <p className="mt-1">
          {submission.kycRejectReason ||
            "No rejection reason was recorded."}
        </p>
        {submission.kycEmailLastError ? (
          <p className="mt-2 text-red-900/90">
            Last email error: {submission.kycEmailLastError}
          </p>
        ) : null}
      </div>
    ) : null}
  </div>
);

export default KycDecisionRecord;
