import CategoryFields from "./CategoryFields";
import CategoryModal from "./CategoryModal";
import FormActions from "./FormActions";

/** The Create Category dialog. */
export default function CreateCategoryDialog({ state, onSubmit, onClose }) {
  return (
    <CategoryModal title="Create Category" onClose={onClose}>
      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-3 lg:grid-cols-2"
      >
        <CategoryFields form={state.form} onChange={state.setField} parentPlaceholder="Parent ID (optional)" />

        {state.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700 lg:col-span-2">
            {state.error}
          </div>
        )}

        <FormActions
          saving={state.saving}
          label="Create Category"
          savingLabel="Creating..."
          onCancel={onClose}
          className="flex gap-2 lg:col-span-2"
        />
      </form>
    </CategoryModal>
  );
}
