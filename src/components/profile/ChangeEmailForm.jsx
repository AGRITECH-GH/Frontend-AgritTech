import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { EMPTY_EMAIL_FORM, validateEmailChange } from "@/lib/accountForms";
import StatusMessage from "./StatusMessage";
import SubmitButton from "./SubmitButton";

const ChangeEmailForm = ({ currentEmail }) => {
  const [form, setForm] = useState(EMPTY_EMAIL_FORM);
  const status = useActionStatus();
  const fieldSetter = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const invalid = validateEmailChange(form);
    if (invalid) {
      status.fail(invalid);
      return;
    }
    const request = { newEmail: form.newEmail.trim(), password: form.password };
    const response = await status.run(() => authService.requestEmailChange(request), {
      successMessage: "Verification email sent to your new email address",
      failureMessage: "Failed to request email change.",
    });
    if (response) setForm(EMPTY_EMAIL_FORM);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Change Email</h2>
      <p className="mb-3 text-xs text-gray-500">Current email: {currentEmail || "-"}</p>

      <div className="space-y-3">
        <label className="block text-sm text-gray-700">
          New Email
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              value={form.newEmail}
              onChange={fieldSetter("newEmail")}
              autoComplete="email"
              spellCheck={false}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary/50"
            />
          </div>
        </label>

        <label className="block text-sm text-gray-700">
          Current Password
          <input
            type="password"
            value={form.password}
            onChange={fieldSetter("password")}
            autoComplete="current-password"
            className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-primary/50"
          />
        </label>
      </div>

      <SubmitButton disabled={status.loading}>
        {status.loading ? "Sending..." : "Request email change"}
        {!status.loading && <ArrowRight size={15} />}
      </SubmitButton>
      <StatusMessage status={status} />
    </form>
  );
};

export default ChangeEmailForm;
