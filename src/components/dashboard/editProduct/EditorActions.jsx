/** Cancel, or save the changes. */
export default function EditorActions({ busy, onCancel }) {
  return (
    <div className="flex justify-end gap-3 border-t pt-4">
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary/90 disabled:opacity-50"
      >
        {busy ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
