/**
 * Admin category management: the create and edit forms, and the request
 * bodies they turn into.
 */
import { getCategoryId } from "@/lib/categories";

export const EMPTY_CREATE_FORM = { name: "", description: "", iconUrl: "", parentId: "" };

export const EMPTY_EDIT_FORM = { id: "", ...EMPTY_CREATE_FORM, isActive: true };

export const getParentId = (category) =>
  String(
    category?.parentId ||
      category?.parent_id ||
      category?.parent?.id ||
      category?.parent?._id ||
      "",
  );

/** The edit form, filled in from a category. */
export const editFormFor = (category) => ({
  id: getCategoryId(category),
  name: category?.name || "",
  description: category?.description || "",
  iconUrl: category?.iconUrl || category?.icon_url || "",
  parentId: getParentId(category),
  isActive: Boolean(category?.isActive ?? category?.active ?? true),
});

export const countChildren = (category) =>
  Array.isArray(category?.children) ? category.children.length : 0;

export const sortCategoriesById = (categories) =>
  [...categories].sort((a, b) => getCategoryId(a).localeCompare(getCategoryId(b)));

/** Why the form can't be sent, or "" when it can. */
export const describeCreateProblem = (form) => (form.name.trim() ? "" : "Category name is required.");

export const describeEditProblem = (form) => {
  if (!form.id.trim()) return "Category ID is required for update.";
  if (!form.name.trim()) return "Category name is required.";
  return "";
};

export const toCreatePayload = (form) => ({
  name: form.name.trim(),
  description: form.description.trim() || undefined,
  iconUrl: form.iconUrl.trim() || undefined,
  parentId: form.parentId.trim() || null,
});

export const toUpdatePayload = (form) => ({
  name: form.name.trim(),
  description: form.description.trim() || null,
  iconUrl: form.iconUrl.trim() || null,
  parentId: form.parentId.trim() || null,
  isActive: Boolean(form.isActive),
});
