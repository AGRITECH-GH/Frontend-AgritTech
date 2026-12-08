const ACTION_CLASS =
  "rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60";
const DANGER_CLASS =
  "rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60";

const CONFIRM_LABELS = {
  disable: { idle: "Confirm Disable", busy: "Saving..." },
  delete: { idle: "Confirm Delete", busy: "Deleting..." },
};

/**
 * Edit / enable / disable / delete for one row. Disabling and deleting ask
 * for a second click. The signed-in admin's own row only offers Edit,
 * because the server refuses to disable or delete your own account.
 */
const UserRowActions = ({
  user,
  isSelf,
  confirming,
  isUpdating,
  isDeleting,
  onEdit,
  onEnable,
  onAsk,
  onConfirm,
  onCancel,
}) => {
  const busy = isUpdating || isDeleting;

  if (confirming) {
    const labels = CONFIRM_LABELS[confirming];
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? labels.busy : labels.idle}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={onEdit} disabled={busy} className={ACTION_CLASS}>
        Edit
      </button>
      {!isSelf && (
        <>
          {user.isActive ? (
            <button type="button" onClick={() => onAsk("disable")} disabled={busy} className={ACTION_CLASS}>
              Disable
            </button>
          ) : (
            <button type="button" onClick={onEnable} disabled={busy} className={ACTION_CLASS}>
              {isUpdating ? "Saving..." : "Enable"}
            </button>
          )}
          <button type="button" onClick={() => onAsk("delete")} disabled={busy} className={DANGER_CLASS}>
            Delete
          </button>
        </>
      )}
    </div>
  );
};

export default UserRowActions;
