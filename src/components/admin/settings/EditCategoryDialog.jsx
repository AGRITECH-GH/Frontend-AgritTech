import CategoryFields from "./CategoryFields";
import CategoryModal from "./CategoryModal";
import FormActions from "./FormActions";

/** The Edit Category dialog, with the active switch. */
export default function EditCategoryDialog({ state, onSubmit, onClose }) {
  const { form, setField } = state;

  return (
    <CategoryModal title="Edit Category" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="text-xs text-muted">
          Category ID: {form.id}
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <CategoryFields form={form} onChange={setField} parentPlaceholder="Parent ID" />
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setField("isActive", e.target.checked)}
          />
          isActive
        </label>

        {state.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700">
            {state.error}
          </div>
        )}

        <FormActions
          saving={state.saving}
          label="Save Changes"
          savingLabel="Updating..."
          onCancel={onClose}
        />
      </form>
    </CategoryModal>
  );
}
