const submitLabel = ({ isSubmitting, isUploadingImages }) => {
  if (isSubmitting) return "Adding...";
  if (isUploadingImages) return "Uploading...";
  return "Add Product";
};

const FormActions = ({ isSubmitting, isSavingDraft, isUploadingImages, onSaveDraft, onCancel }) => {
  const isBusy = isSubmitting || isSavingDraft || isUploadingImages;
  return (
    <div className="flex justify-end gap-4">
      <button
        type="button"
        onClick={onSaveDraft}
        disabled={isBusy}
        className="rounded-lg border border-border px-6 py-2 text-sm font-medium text-foreground transition hover:bg-surface disabled:opacity-60"
      >
        {isSavingDraft ? "Saving Draft..." : "Save Draft"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-lg border border-border px-6 py-2 text-sm font-medium text-foreground transition hover:bg-surface"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isBusy}
        className="flex items-center gap-2 rounded-full bg-green-600 px-8 py-2 text-sm font-medium text-white transition disabled:opacity-60 hover:bg-green-700"
      >
        {submitLabel({ isSubmitting, isUploadingImages })}
      </button>
    </div>
  );
};

export default FormActions;
