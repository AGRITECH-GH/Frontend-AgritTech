/** Whether buyers can see the product, or it's kept as a draft. */
export default function PublishedSwitch({ isPublished, onToggle, idFor }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-gray-50 p-4">
      <div>
        <p id={idFor("status")} className="font-medium text-gray-900">
          Published
        </p>
        <p id={idFor("status-hint")} className="text-sm text-gray-600">
          {isPublished ? "On sale once approved. Changing the name, description, unit or photos needs a new check." : "Saved as a draft and hidden from buyers."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isPublished}
        aria-labelledby={idFor("status")}
        aria-describedby={idFor("status-hint")}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          isPublished ? "bg-green-500" : "bg-gray-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            isPublished ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
