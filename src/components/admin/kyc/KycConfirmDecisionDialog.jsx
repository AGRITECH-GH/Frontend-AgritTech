import { Button } from "@/components/ui/button";
import ModalDialog from "@/components/ui/ModalDialog";

const COPY = {
  approve: {
    title: (name) => `Approve ${name}'s KYC?`,
    description: (submission) =>
      `${submission.fullName} will be marked as verified and emailed at ${submission.email}.`,
    confirmLabel: "Approve KYC",
    confirmClass: "bg-green-600 hover:bg-green-700",
  },
  reject: {
    title: (name) => `Reject ${name}'s KYC?`,
    description: (submission, reason) =>
      `${submission.fullName} will be emailed at ${submission.email} with this reason: "${reason}"`,
    confirmLabel: "Reject KYC",
    confirmClass: "bg-red-600 hover:bg-red-700",
  },
};

/** Asks the admin to confirm a decision, because it emails the farmer straight away. */
const KycConfirmDecisionDialog = ({ decision, submission, reason, onConfirm, onCancel }) => {
  const copy = COPY[decision];

  return (
    <ModalDialog
      id="kyc-decision-modal"
      role="alertdialog"
      title={copy.title(submission.fullName)}
      description={copy.description(submission, reason.trim())}
      onDismiss={onCancel}
    >
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button type="button" variant="outline" onClick={onCancel} className="w-full" autoFocus>
          Cancel
        </Button>
        <Button type="button" onClick={onConfirm} className={`w-full text-white ${copy.confirmClass}`}>
          {copy.confirmLabel}
        </Button>
      </div>
    </ModalDialog>
  );
};

export default KycConfirmDecisionDialog;
