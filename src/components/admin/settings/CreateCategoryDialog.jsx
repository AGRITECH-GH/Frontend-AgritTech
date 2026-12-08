import ModalDialog from "@/components/ui/ModalDialog";
import CategoryFields from "./CategoryFields";
import FormActions from "./FormActions";
import FormError from "./FormError";

/** The Create Category dialog. Subcategories go under a top-level category. */
export default function CreateCategoryDialog({ state, categories, onSubmit, onClose }) {
  return (
    <ModalDialog
      id="create-category"
      title="Create Category"
      description="Sellers choose a category when they list a product, and buyers filter by it."
      onDismiss={state.saving ? undefined : onClose}
    >
      <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
        <CategoryFields idPrefix="new-category-field" form={state.form} onChange={state.setField} categories={categories} />
        <FormError message={state.error} />
        <FormActions saving={state.saving} label="Create Category" savingLabel="Creating..." onCancel={onClose} />
      </form>
    </ModalDialog>
  );
}
