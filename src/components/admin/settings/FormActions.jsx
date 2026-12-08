/** A dialog's submit and Cancel buttons. */
export default function FormActions({ saving, label, savingLabel, onCancel, className = "flex flex-wrap gap-2" }) {
  return (
    <div className={className}>
      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {saving ? savingLabel : label}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground"
      >
        Cancel
      </button>
    </div>
  );
}
