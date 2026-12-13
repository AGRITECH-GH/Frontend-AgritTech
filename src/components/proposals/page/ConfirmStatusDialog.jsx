import ModalDialog from "@/components/ui/ModalDialog";
import { describeStatusChange, getStatusAction } from "@/lib/barterProposals";

/** Asks before accepting, rejecting or cancelling a proposal. */
export default function ConfirmStatusDialog({ confirming, updating, onConfirm, onKeep }) {
  if (!confirming) return null;
  const { proposal, status } = confirming;
  const action = getStatusAction(proposal, status);
  const danger = status !== "accepted";

  return (
    <ModalDialog
      id="confirm-barter-status"
      role="alertdialog"
      title={action.title}
      description={describeStatusChange(proposal, status)}
      onDismiss={updating ? undefined : onKeep}
    >
      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={onKeep}
          disabled={updating}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface disabled:opacity-70"
        >
          {action.keep}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={updating}
          className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-70 ${
            danger ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:opacity-90"
          }`}
        >
          {updating ? "Saving…" : action.confirm}
        </button>
      </div>
    </ModalDialog>
  );
}
