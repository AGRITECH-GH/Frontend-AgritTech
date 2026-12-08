import { useState } from "react";
import { USER_ROLES, editFormFor } from "@/lib/adminUsers";

const CheckboxField = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm text-foreground">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {label}
  </label>
);

/** Role, access and verification for one user. onSave resolves true when saved. */
const EditUserModal = ({ user, isSaving, onSave, onClose }) => {
  const [form, setForm] = useState(() => editFormFor(user));
  const setField = (name) => (value) => setForm((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (await onSave(form)) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Update User
            </h2>
            <p className="mt-1 text-sm text-muted">
              Manage access, role, and verification for {user.name}
              .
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

          <label className="block text-sm text-foreground">
            Role
            <select
              value={form.role}
              onChange={(e) => setField("role")(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none"
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CheckboxField label="Active account" checked={form.isActive} onChange={setField("isActive")} />
            <CheckboxField label="Verified user" checked={form.isVerified} onChange={setField("isVerified")} />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Set <strong>isActive</strong> to false to revoke access. Set
            the role to <strong>ADMIN</strong> to transfer ownership to
            another user.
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
