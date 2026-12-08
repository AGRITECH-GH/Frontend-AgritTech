import { MailWarning } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";

/** Orders need a verified email; this explains that and resends the link. */
const VerifyEmailNotice = ({ email }) => {
  const status = useActionStatus();

  const resend = () => {
    if (!email || status.loading) return;
    status.run(
      async () => {
        try {
          await authService.resendVerificationEmail(email);
          return { message: "Verification link sent. Open it, then come back to place your order." };
        } catch {
          throw new Error("We couldn't send the link. Please try again.");
        }
      },
      { successMessage: "", failureMessage: "" },
    );
  };

  return (
    <section
      aria-labelledby="verify-email-title"
      className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <MailWarning aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <h2 id="verify-email-title" className="font-semibold">Verify your email to place an order</h2>
          <p>
            We sent a link to {email || "your email address"} when you signed up. Every order, cash or
            online, needs a verified email.
          </p>
          <p role="status" className="mt-1 font-medium text-green-700 empty:hidden">
            {status.message}
          </p>
          {status.error && (
            <p role="alert" className="mt-1 font-medium text-red-700">
              {status.error}
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={resend}
        disabled={status.loading || !email}
        className="shrink-0 rounded-xl border border-amber-300 bg-white px-4 py-2 font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.loading ? "Sending…" : "Send the link again"}
      </button>
    </section>
  );
};

export default VerifyEmailNotice;
