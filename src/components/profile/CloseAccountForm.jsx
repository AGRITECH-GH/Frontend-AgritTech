import { useState } from "react";
import { Trash2 } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import StatusMessage from "./StatusMessage";

/** Deletes the account after the password is confirmed, then calls onClosed. */
const CloseAccountForm = ({ onClosed }) => {
  const [password, setPassword] = useState("");
  const status = useActionStatus();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!password) {
      status.fail("Password is required to delete your account.");
      return;
    }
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
    </form>
  );
};

export default CloseAccountForm;
