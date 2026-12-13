import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import logo from "@/assets/logo.svg";
import PasswordField from "@/components/profile/PasswordField";
import StatusMessage from "@/components/profile/StatusMessage";
import SubmitButton from "@/components/profile/SubmitButton";
import { useAuth } from "@/context/useAuth";
import { useActionStatus } from "@/hooks/useActionStatus";
import { authService } from "@/lib";
import { EMPTY_PASSWORD_FORM, MIN_PASSWORD_LENGTH, validateOwnPassword } from "@/lib/accountForms";
import { getHomePath } from "@/lib/roleHome";

/**
 * Where someone with a temporary password chooses their own. Every other
 * signed-in page sends them here until they have.
 */
export default function SetPassword() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const status = useActionStatus();
  const [form, setForm] = useState(EMPTY_PASSWORD_FORM);
  const fieldSetter = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  if (!user?.mustChangePassword) return <Navigate to={getHomePath(user?.role)} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validateOwnPassword(form);
    if (problem) {
      status.fail(problem);
      return;
    }
    const request = { currentPassword: form.currentPassword, newPassword: form.newPassword };
    const response = await status.run(() => authService.changePassword(request), {
      successMessage: "Password changed",
      failureMessage: "We couldn't save your password. Please try again.",
    });
    if (response) updateUser({ mustChangePassword: false });
  };

  const signOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-10">
      <main className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <img src={logo} alt="FarmBridge" className="mx-auto mb-4 h-8 w-8" />
        <h1 className="text-center text-2xl font-bold text-gray-900">Choose your own password</h1>
        <p className="mb-6 mt-2 text-center text-sm text-gray-600">
          Your agent set a temporary password for you. Replace it with one only you know.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <PasswordField
            label="Temporary password"
            value={form.currentPassword}
            onChange={fieldSetter("currentPassword")}
            autoComplete="current-password"
          />
          <PasswordField
            label="Your new password"
            value={form.newPassword}
            onChange={fieldSetter("newPassword")}
            autoComplete="new-password"
          />
          <PasswordField
            label="New password again"
            value={form.confirmNewPassword}
            onChange={fieldSetter("confirmNewPassword")}
            autoComplete="new-password"
          />
          <p className="text-xs text-gray-600">
            At least {MIN_PASSWORD_LENGTH} characters, including a number.
          </p>
          <SubmitButton disabled={status.loading}>
            <KeyRound size={15} aria-hidden="true" />
            {status.loading ? "Saving..." : "Save my password"}
          </SubmitButton>
          <StatusMessage status={status} />
        </form>

        <button
          type="button"
          onClick={signOut}
          className="mt-5 w-full text-center text-sm font-semibold text-primary hover:underline"
        >
          Log out
        </button>
      </main>
    </div>
  );
}
