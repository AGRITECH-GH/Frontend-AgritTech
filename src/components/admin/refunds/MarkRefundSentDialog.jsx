import { useState } from "react";
import ModalDialog from "@/components/ui/ModalDialog";
import FormActions from "@/components/admin/settings/FormActions";
import FormError from "@/components/admin/settings/FormError";
import { REFERENCE_MAX_LENGTH, describeReferenceProblem, describeRefund } from "@/lib/refunds";

/** Records a refund the admin has already sent in Paystack. */
const MarkRefundSentDialog = ({ refund, onConfirm, onCancel }) => {
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const row = describeRefund(refund);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = describeReferenceProblem(reference);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onConfirm(refund.id, reference.trim());
    } catch (err) {
      setError(err?.message || "We couldn't save this. Please try again.");
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      id="mark-refund-sent"
      title={`Did you send ${row.amount} to ${row.buyerName}?`}
      description={`FarmBridge doesn't move the money. Refund payment ${row.paymentReference} in Paystack first, then save its refund reference here. We'll email the buyer, and this can't be undone.`}
      onDismiss={saving ? undefined : onCancel}
    >
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <label className="block text-sm text-foreground">
          Refund reference
          <input
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            maxLength={REFERENCE_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          />
        </label>
        <FormError message={error} />
        <FormActions saving={saving} label="Mark as sent" savingLabel="Saving…" onCancel={onCancel} />
      </form>
    </ModalDialog>
  );
};

export default MarkRefundSentDialog;
