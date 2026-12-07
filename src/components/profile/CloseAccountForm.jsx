import { useState } from "react";
import { Trash2 } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { Button } from "@/components/ui/button";
import ModalDialog from "@/components/ui/ModalDialog";
import StatusMessage from "./StatusMessage";

const ConfirmCloseAccountDialog = ({ email, onConfirm, onCancel }) => (
  <ModalDialog
    id="close-account-modal"
    role="alertdialog"
    title="Close your account?"
    description={`This permanently deletes the FarmBridge account for ${email || "this user"}. You will be signed out, and this can't be undone.`}
    onDismiss={onCancel}
  >
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button type="button" variant="outline" onClick={onCancel} className="w-full" autoFocus>
        Keep my account
      </Button>
      <Button type="button" onClick={onConfirm} className="w-full bg-red-600 hover:bg-red-700">
        Close account
      </Button>
    </div>
  </ModalDialog>
);

/**
 * Deletes the account once the password is given and the farmer confirms
 * in a dialog, then calls onClosed.
 */
const CloseAccountForm = ({ email, onClosed }) => {
  const [password, setPassword] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const status = useActionStatus();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!password) {
      status.fail("Password is required to delete your account.");
      return;
    }
    setIsConfirming(true);
  };

  const closeAccount = async () => {
    setIsConfirming(false);
    const response = await status.run(() => authService.deleteAccount({ password }), {
      successMessage: "Account deleted successfully",
      failureMessage: "Failed to delete account.",
    });
    if (!response) return;
    try {
      await onClosed();
    } catch (err) {
      status.fail(err?.message || "Failed to delete account.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-red-700">Close Account</h2>
      <p className="mb-4 text-sm text-gray-600">
        This action is permanent. Your account and data will be removed.
      </p>

      <label className="block text-sm text-gray-700">
        Confirm with Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          className="mt-1 w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-red-400"
        />
      </label>

      <button
        type="submit"
        disabled={status.loading}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
      >
        <Trash2 size={15} />
        {status.loading ? "Closing..." : "Close account"}
      </button>
      <StatusMessage status={status} />
      {isConfirming && (
        <ConfirmCloseAccountDialog
          email={email}
          onConfirm={closeAccount}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </form>
  );
};

export default CloseAccountForm;
