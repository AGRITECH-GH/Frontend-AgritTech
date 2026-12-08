import ModalDialog from "@/components/ui/ModalDialog";
import { listUnclearableFields } from "@/lib/adminCategories";
import CategoryFields from "./CategoryFields";
import FormActions from "./FormActions";
import FormError from "./FormError";

const HideConfirmation = ({ name, childCount, saving, onConfirm, onKeep }) => (
  <ModalDialog
    id="hide-category"
    role="alertdialog"
    title={`Hide “${name}”?`}
    description={`Sellers won't be able to pick it and buyers won't see it in the marketplace${
      childCount ? `, and its ${childCount === 1 ? "subcategory" : `${childCount} subcategories`} will be hidden too` : ""
    }. Hidden categories drop off this page, so it can't be shown again from here yet.`}
    onDismiss={saving ? undefined : onKeep}
  >
    <div className="mt-5 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onConfirm}
        disabled={saving}
        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Hiding..." : `Hide ${name}`}
      </button>
      <button
        type="button"
        onClick={onKeep}
        disabled={saving}
        className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground"
      >
        Keep showing
      </button>
    </div>
  </ModalDialog>
);

/** The Edit Category dialog, with the switch that shows or hides it in the marketplace. */
export default function EditCategoryDialog({ state, editing, confirmingHide, onConfirmHide, onKeepShowing, onSubmit, onClose }) {
  const { form, setField } = state;
  const unclearable = listUnclearableFields(editing.initial, form);

  if (confirmingHide) {
    return (
      <HideConfirmation
        name={form.name.trim()}
        childCount={editing.childCount}
        saving={state.saving}
        onConfirm={onConfirmHide}
        onKeep={onKeepShowing}
      />
    );
  }

  return (
    <ModalDialog
      id="edit-category"
      title="Edit Category"
      description="Changes show in the marketplace as soon as you save."
      onDismiss={state.saving ? undefined : onClose}
    >
      <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
        <CategoryFields idPrefix="category-field" form={form} onChange={setField} parentName={editing.parentName} />

        {unclearable.length > 0 && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
            Emptying the {unclearable.join(" and ")} isn't saved yet: the current {unclearable.length > 1 ? "values stay" : "value stays"}.
          </p>
        )}

        <label className="flex items-start gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setField("isActive", e.target.checked)}
            className="mt-0.5"
          />
          <span>
            Show in marketplace
            <span className="block text-xs text-muted">Hidden categories can't be picked by sellers or seen by buyers.</span>
          </span>
        </label>

        <FormError message={state.error} />
        <FormActions saving={state.saving} label="Save Changes" savingLabel="Saving..." onCancel={onClose} />
      </form>
    </ModalDialog>
  );
}
