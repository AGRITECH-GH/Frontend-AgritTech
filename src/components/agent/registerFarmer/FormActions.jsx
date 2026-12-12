export default function FormActions({ canSubmit, isSubmitting, onCancel }) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-xl border border-border bg-white px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface"
        disabled={isSubmitting}
      >
        Cancel
      </button>
      <button
        type="submit"
        className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={!canSubmit || isSubmitting}
      >
        {isSubmitting ? "Registering..." : "Register Farmer"}
      </button>
    </div>
  );
}
