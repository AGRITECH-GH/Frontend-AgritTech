const SUBMIT_LABELS = {
  saving: "Saving…",
  uploading: "Uploading photos…",
};

/** The editor's footer: what went wrong, Cancel, and save. Stays in view while the form scrolls. */
export default function EditorActions({ stage, detailsSaved, error, onCancel }) {
  const busy = stage !== null;
  const idle = detailsSaved ? "Try uploading again" : "Save changes";
  return (
    <div className="sticky -bottom-5 -mx-5 mt-2 border-t border-gray-200 bg-white px-5 pb-5 pt-4 sm:-bottom-6 sm:-mx-6 sm:px-6 sm:pb-6">
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          {detailsSaved ? "Close" : "Cancel"}
        </button>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary/90 disabled:opacity-50"
        >
          {SUBMIT_LABELS[stage] || idle}
        </button>
      </div>
    </div>
  );
}
