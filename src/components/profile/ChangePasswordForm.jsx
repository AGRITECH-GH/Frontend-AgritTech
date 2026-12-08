import { useState } from "react";
import { KeyRound } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { EMPTY_PASSWORD_FORM, validatePasswordChange } from "@/lib/accountForms";
import PasswordField from "./PasswordField";
import StatusMessage from "./StatusMessage";
import SubmitButton from "./SubmitButton";

const ChangePasswordForm = () => {
  const [form, setForm] = useState(EMPTY_PASSWORD_FORM);
  const status = useActionStatus();
  const fieldSetter = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const invalid = validatePasswordChange(form);
    if (invalid) {
      status.fail(invalid);
      return;
    }
    const request = { currentPassword: form.currentPassword, newPassword: form.newPassword };
    const response = await status.run(() => authService.changePassword(request), {
      successMessage: "Password changed successfully",
      failureMessage: "Failed to change password.",
    });
    if (response) setForm(EMPTY_PASSWORD_FORM);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Change Password</h2>
      <p className="mb-3 text-sm text-gray-500">Update your password to keep your account secure.</p>

      <div className="space-y-3">
        <PasswordField
          label="Current Password"
          value={form.currentPassword}
          onChange={fieldSetter("currentPassword")}
          autoComplete="current-password"
        />
        <PasswordField
          label="New Password"
          value={form.newPassword}
          onChange={fieldSetter("newPassword")}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm New Password"
          value={form.confirmNewPassword}
          onChange={fieldSetter("confirmNewPassword")}
          autoComplete="new-password"
        />
      </div>

      <SubmitButton disabled={status.loading}>
        <KeyRound size={15} />
        {status.loading ? "Updating..." : "Update password"}
      </SubmitButton>
      <StatusMessage status={status} />
    </form>
  );
};

export default ChangePasswordForm;
