import { useState } from "react";
import ModalDialog from "@/components/ui/ModalDialog";
import FormActions from "@/components/admin/settings/FormActions";
import FormError from "@/components/admin/settings/FormError";
import { REASON_MAX_LENGTH, describeReasonProblem } from "@/lib/listingReviews";

/** Asks why a listing can't go live; the seller is sent the answer. */
const SendBackDialog = ({ listing, saving, error, onConfirm, onCancel }) => {
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = describeReasonProblem(reason);
    setProblem(found);
    if (!found) onConfirm(reason.trim());
  };

  return (
    <ModalDialog
      id="send-back-listing"
      title={`Send back "${listing.title}"?`}
      description="It becomes a draft. The seller sees your reason and can correct it and publish it again."
      onDismiss={saving ? undefined : onCancel}
    >
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <label className="block text-sm text-foreground">
          Reason
          <textarea
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={REASON_MAX_LENGTH}
            className="mt-1 w-full resize-none rounded-xl border border-border bg-white px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          />
        </label>
        <FormError message={problem || error} />
        <FormActions saving={saving} label="Send back" savingLabel="Sending…" onCancel={onCancel} />
      </form>
    </ModalDialog>
  );
};

export default SendBackDialog;
