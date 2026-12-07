import { CheckCircle2 } from "lucide-react";

const MESSAGES = {
  pending:
    "There are no pending farmer submissions to review right now. When a farmer uploads KYC, the documents will appear here.",
  reviewed:
    "Select a reviewed KYC decision to inspect the submitted documents and resend the decision email if needed.",
};

/** Shown in place of the details when nothing is selected. */
const KycQueueCleared = ({ queue }) => (
  <div className="flex min-h-[28rem] flex-col items-center justify-center rounded-3xl border border-dashed border-border/70 bg-white px-6 text-center shadow-sm">
    <CheckCircle2 className="h-12 w-12 text-green-600" />
    <h2 className="mt-4 text-xl font-semibold text-foreground">
      Queue cleared
    </h2>
    <p className="mt-2 max-w-md text-sm text-muted">
      {MESSAGES[queue]}
    </p>
  </div>
);

export default KycQueueCleared;
