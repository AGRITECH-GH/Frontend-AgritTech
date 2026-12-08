import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { isEmailVerified } from "@/lib/userProfile";
import SettingsCard from "./SettingsCard";
import StatusLabel from "./StatusLabel";
import StatusMessage from "./StatusMessage";

const EmailVerificationCard = ({ user }) => {
  const status = useActionStatus();
  const verified = isEmailVerified(user);

  const resend = () => {
    if (!user?.email || status.loading) return;
    status.run(() => authService.resendVerificationEmail(user.email), {
      successMessage: "Verification link sent. Please check your inbox.",
      failureMessage: "Could not resend verification email.",
    });
  };

  return (
    <SettingsCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">Email verification</p>
          <StatusLabel tone={verified ? "success" : "warning"}>
            {verified ? "Verified" : "Not verified"}
          </StatusLabel>
        </div>

        {!verified && (
          <button
            type="button"
            disabled={status.loading || !user?.email}
            onClick={resend}
            className="inline-flex items-center justify-center rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status.loading ? "Sending..." : "Send verification link"}
          </button>
        )}
      </div>

      <StatusMessage status={status} />
    </SettingsCard>
  );
};

export default EmailVerificationCard;
