import { Edit2, Trash2, Loader2 } from "lucide-react";

const ConfirmDelete = ({ onConfirm, onCancel }) => (
  <>
    <button
      type="button"
      onClick={onConfirm}
      className="rounded px-2 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 transition"
    >
      Confirm
    </button>
    <button
      type="button"
      onClick={onCancel}
      className="rounded border border-border px-2 py-1 text-xs font-medium text-muted hover:bg-surface transition"
    >
      Cancel
    </button>
  </>
);

const InventoryRowActions = ({
  isDraft,
  isConfirmingDelete,
  isLoadingEdit,
  isPublishing,
  onEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
  onPublish,
}) => (
  <div className="flex gap-2">
    {isConfirmingDelete ? (
      <ConfirmDelete onConfirm={onConfirmDelete} onCancel={onCancelDelete} />
    ) : (
      <>
        <button
          type="button"
          onClick={onEdit}
          disabled={isLoadingEdit}
          className="rounded p-1 text-muted transition hover:bg-primary/10 hover:text-primary"
          aria-label="Edit product"
        >
          {isLoadingEdit ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Edit2 className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onRequestDelete}
          className="rounded p-1 text-muted transition hover:bg-red-100 hover:text-red-600"
          aria-label="Delete product"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        {isDraft && (
          <button
            type="button"
            onClick={onPublish}
            disabled={isPublishing}
            className="rounded border border-green-200 px-2 py-1 text-xs font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50"
            title="Publish draft"
          >
            {isPublishing ? "Publishing..." : "Publish"}
          </button>
        )}
      </>
    )}
  </div>
);

export default InventoryRowActions;
