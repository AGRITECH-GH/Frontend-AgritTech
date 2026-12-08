import { useState } from "react";
import { adminService } from "@/lib";
import {
  EMPTY_CREATE_FORM,
  EMPTY_EDIT_FORM,
  describeCreateProblem,
  describeEditProblem,
  describeSaveError,
  editFormFor,
  isHiding,
  toCreatePayload,
  toUpdatePayload,
} from "@/lib/adminCategories";
import { getCategoryId } from "@/lib/categories";

/** One form's state: its values, whether it is saving, and its error. */
const useFormState = (empty) => {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };
  return { form, setForm, setField, saving, setSaving, error, setError };
};

/**
 * Creating a category and editing one, each in its own dialog. The page
 * shows one notice at a time: it is cleared when the next action starts.
 */
export function useCategoryEditor({ categories, refresh }) {
  const create = useFormState(EMPTY_CREATE_FORM);
  const edit = useFormState(EMPTY_EDIT_FORM);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmingHide, setConfirmingHide] = useState(false);
  const [notice, setNotice] = useState(null);

  // A save can succeed while the list fails to reload; say which happened.
  const reloadAfter = async (done) => {
    try {
      await refresh();
      setNotice({ tone: "success", message: done });
    } catch {
      setNotice({ tone: "warning", message: `${done} The list couldn't be reloaded, so refresh the page to see it.` });
    }
  };

  const openCreate = () => {
    setNotice(null);
    create.setError("");
    setIsCreateOpen(true);
  };

  const closeCreate = () => {
    setIsCreateOpen(false);
    create.setError("");
    create.setForm(EMPTY_CREATE_FORM);
  };

  const submitCreate = async (event) => {
    event.preventDefault();
    const problem = describeCreateProblem(create.form, categories);
    if (problem) {
      create.setError(problem);
      return;
    }

    create.setSaving(true);
    try {
      await adminService.createCategory(toCreatePayload(create.form));
    } catch (err) {
      create.setError(describeSaveError(err, "create"));
      create.setSaving(false);
      return;
    }
    create.setSaving(false);
    const name = create.form.name.trim();
    closeCreate();
    await reloadAfter(`Created “${name}”.`);
  };

  const startEdit = (category, parent = null) => {
    if (!getCategoryId(category)) return;
    setNotice(null);
    const form = editFormFor(category, parent);
    edit.setError("");
    edit.setForm(form);
    setConfirmingHide(false);
    setEditing({ initial: form, parentName: parent?.name || "", childCount: category?.children?.length || 0 });
  };

  const cancelEdit = () => {
    setEditing(null);
    setConfirmingHide(false);
    edit.setError("");
    edit.setForm(EMPTY_EDIT_FORM);
  };

  const saveEdit = async () => {
    edit.setSaving(true);
    try {
      await adminService.updateCategory(edit.form.id.trim(), toUpdatePayload(edit.form));
    } catch (err) {
      edit.setError(describeSaveError(err, "update"));
      edit.setSaving(false);
      setConfirmingHide(false);
      return;
    }
    edit.setSaving(false);
    const name = edit.form.name.trim();
    const hidden = isHiding(editing.initial, edit.form);
    cancelEdit();
    await reloadAfter(hidden ? `Hid “${name}” from the marketplace.` : `Saved “${name}”.`);
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    const problem = describeEditProblem(edit.form, categories, editing?.initial);
    if (problem) {
      edit.setError(problem);
      return;
    }
    // Hiding can't be undone from this page yet, so it is confirmed first.
    if (isHiding(editing?.initial, edit.form) && !confirmingHide) {
      setConfirmingHide(true);
      return;
    }
    await saveEdit();
  };

  return {
    create,
    edit,
    isCreateOpen,
    openCreate,
    closeCreate,
    submitCreate,
    editing,
    startEdit,
    cancelEdit,
    submitEdit,
    confirmingHide,
    confirmHide: saveEdit,
    keepShowing: () => {
      setConfirmingHide(false);
      edit.setField("isActive", true);
    },
    notice,
  };
}
