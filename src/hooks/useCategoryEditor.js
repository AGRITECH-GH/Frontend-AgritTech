import { useState } from "react";
import { adminService } from "@/lib";
import {
  EMPTY_CREATE_FORM,
  EMPTY_EDIT_FORM,
  describeCreateProblem,
  describeEditProblem,
  editFormFor,
  toCreatePayload,
  toUpdatePayload,
} from "@/lib/adminCategories";
import { getCategoryId } from "@/lib/categories";

/** One form's state: its values, whether it is saving, and its messages. */
const useFormState = (empty) => {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  return { form, setForm, setField, saving, setSaving, error, setError, success, setSuccess };
};

/** Creating a category and editing one, each in its own dialog. */
export function useCategoryEditor({ refresh }) {
  const create = useFormState(EMPTY_CREATE_FORM);
  const edit = useFormState(EMPTY_EDIT_FORM);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState("");

  const openCreate = () => {
    create.setError("");
    create.setSuccess("");
    setIsCreateOpen(true);
  };

  const submitCreate = async (event) => {
    event.preventDefault();
    create.setError("");
    create.setSuccess("");

    const problem = describeCreateProblem(create.form);
    if (problem) {
      create.setError(problem);
      return;
    }

    create.setSaving(true);
    try {
      await adminService.createCategory(toCreatePayload(create.form));
      create.setSuccess("Category created successfully.");
      create.setForm(EMPTY_CREATE_FORM);
      setIsCreateOpen(false);
      await refresh();
    } catch (err) {
      create.setError(err.message || "Failed to create category.");
    } finally {
      create.setSaving(false);
    }
  };

  const startEdit = (category) => {
    const categoryId = getCategoryId(category);
    if (!categoryId) return;
    edit.setError("");
    edit.setSuccess("");
    setEditingCategoryId(categoryId);
    edit.setForm(editFormFor(category));
  };

  const cancelEdit = () => {
    setEditingCategoryId("");
    edit.setError("");
    edit.setSuccess("");
    edit.setForm(EMPTY_EDIT_FORM);
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    edit.setError("");
    edit.setSuccess("");

    const problem = describeEditProblem(edit.form);
    if (problem) {
      edit.setError(problem);
      return;
    }

    edit.setSaving(true);
    try {
      await adminService.updateCategory(edit.form.id.trim(), toUpdatePayload(edit.form));
      edit.setSuccess("Category updated successfully.");
      setEditingCategoryId("");
      edit.setForm(EMPTY_EDIT_FORM);
      await refresh();
    } catch (err) {
      edit.setError(err.message || "Failed to update category.");
    } finally {
      edit.setSaving(false);
    }
  };

  return {
    create,
    edit,
    isCreateOpen,
    openCreate,
    closeCreate: () => setIsCreateOpen(false),
    submitCreate,
    editingCategoryId,
    startEdit,
    cancelEdit,
    submitEdit,
    success: create.success || edit.success,
  };
}
