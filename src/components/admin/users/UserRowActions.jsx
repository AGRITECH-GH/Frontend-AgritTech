const ACTION_CLASS =
  "rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60";

/** Edit / enable-disable / delete, or the delete confirmation for this row. */
const UserRowActions = ({
  user,
  isConfirmingDelete,
  isUpdating,
  isDeleting,
  onEdit,
  onToggleActive,
  onAskDelete,
  onConfirmDelete,
  onCancelDelete,
}) => {
  const busy = isUpdating || isDeleting;

  return (
    <div className="flex items-center gap-2">
      {isConfirmingDelete ? (
        <>
          <button
            type="button"
            onClick={onConfirmDelete}
            disabled={isDeleting}
            className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Confirm Delete"}
          </button>
          <button
            type="button"
            onClick={onCancelDelete}
            className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface"
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={onEdit} disabled={busy} className={ACTION_CLASS}>
            Edit
          </button>
          <button type="button" onClick={onToggleActive} disabled={busy} className={ACTION_CLASS}>
            {isUpdating ? "Saving..." : user.isActive ? "Disable" : "Enable"}
          </button>
          <button
            type="button"
            onClick={onAskDelete}
            disabled={busy}
            className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Delete
          </button>
        </>
      )}
    </div>
  );
};

export default UserRowActions;
