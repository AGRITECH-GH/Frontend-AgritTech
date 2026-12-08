import { useEffect, useId, useState } from "react";
import { USER_ROLES, editFormFor, roleLabel } from "@/lib/adminUsers";

const CheckboxField = ({ label, checked, onChange, disabled }) => (
  <label className="flex items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm text-foreground has-[:disabled]:opacity-60">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
    />
    {label}
  </label>
);

/**
 * Role, access and email verification for one user. onSave resolves true
 * when saved. Your own role and access are locked: changing them could lock
 * you out, and the server refuses to disable your own account.
 */
const EditUserModal = ({ user, isSelf, isSaving, onSave, onClose }) => {
  const [form, setForm] = useState(() => editFormFor(user));
  const setField = (name) => (value) => setForm((current) => ({ ...current, [name]: value }));
  const headingId = useId();
  const roleId = useId();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (await onSave(form)) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={headingId} className="text-lg font-semibold text-foreground">
              Update User
            </h2>
            <p className="mt-1 text-sm text-muted">
              Change the role, access and email verification for {user.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-3 py-1 text-sm text-foreground hover:bg-surface"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-surface/60 p-3 text-sm text-foreground/80">
            <p className="font-medium text-foreground">
              {user.name}
            </p>
            <p>{user.email}</p>
          </div>

          <div>
            <label htmlFor={roleId} className="block text-sm text-foreground">
              Role
            </label>
            <select
              id={roleId}
              value={form.role}
              onChange={(e) => setField("role")(e.target.value)}
              disabled={isSelf}
              autoFocus={!isSelf}
              className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none disabled:opacity-60"
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>{roleLabel(role)}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CheckboxField
              label="Active account"
              checked={form.isActive}
              onChange={setField("isActive")}
              disabled={isSelf}
            />
            <CheckboxField label="Email verified" checked={form.isVerified} onChange={setField("isVerified")} />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            {isSelf
              ? "This is your account. Another admin has to change your role or access."
              : "A user whose account is not active can't sign in or renew their session. Admins can manage every account, so only give the Admin role to people you trust."}
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
