/**
 * Admin category management: the create and edit forms, the checks they
 * must pass, and the request bodies they turn into.
 */
import { describeIconUrlProblem, flattenCategories, getCategoryIcon, getCategoryId } from "@/lib/categories";

export const EMPTY_CREATE_FORM = { name: "", description: "", iconUrl: "", parentId: "" };

export const EMPTY_EDIT_FORM = { id: "", ...EMPTY_CREATE_FORM, isActive: true };

export const NAME_MAX_LENGTH = 100;

export const getParentId = (category) =>
  String(
    category?.parentId ||
      category?.parent_id ||
      category?.parent?.id ||
      category?.parent?._id ||
      "",
  );

/**
 * The edit form, filled in from a category. Subcategories arrive nested
 * without their parent's id, so the parent is passed alongside.
 */
export const editFormFor = (category, parent = null) => ({
  id: getCategoryId(category),
  name: category?.name || "",
  description: category?.description || "",
  iconUrl: getCategoryIcon(category),
  parentId: getCategoryId(parent) || getParentId(category),
  isActive: Boolean(category?.isActive ?? category?.active ?? true),
});

export const countChildren = (category) =>
  Array.isArray(category?.children) ? category.children.length : 0;

/** Whether another category, top-level or nested, already has this name (case ignored). */
export const isNameTaken = (name, categories, exceptId = "") => {
  const wanted = String(name || "").trim().toLocaleLowerCase();
  if (!wanted) return false;
  return flattenCategories(categories).some(
    ({ category }) =>
      getCategoryId(category) !== exceptId && String(category?.name || "").trim().toLocaleLowerCase() === wanted,
  );
};

const describeNameProblem = (name, categories, exceptId) => {
  const trimmed = name.trim();
  if (!trimmed) return "Category name is required.";
  if (trimmed.length > NAME_MAX_LENGTH) return `Keep the name to ${NAME_MAX_LENGTH} characters or fewer.`;
  if (isNameTaken(trimmed, categories, exceptId)) return `A category named “${trimmed}” already exists.`;
  return "";
};

/** Why the create form can't be sent, or "" when it can. */
export const describeCreateProblem = (form, categories = []) =>
  describeNameProblem(form.name, categories) || describeIconUrlProblem(form.iconUrl);

/**
 * Why the edit form can't be sent, or "" when it can. An icon saved before
 * the Cloudinary rule is let through until someone changes it.
 */
export const describeEditProblem = (form, categories = [], initial = null) => {
  if (!form.id.trim()) return "Category ID is required for update.";
  const nameProblem = describeNameProblem(form.name, categories, form.id.trim());
  if (nameProblem) return nameProblem;
  if (initial && form.iconUrl.trim() === initial.iconUrl.trim()) return "";
  return describeIconUrlProblem(form.iconUrl);
};

/**
 * The fields the admin emptied that the server will keep anyway: it only
 * saves a description or icon that has a value.
 */
export const listUnclearableFields = (initial, form) =>
  [
    ["description", "description"],
    ["iconUrl", "icon"],
  ]
    .filter(([field]) => initial?.[field]?.trim() && !form[field].trim())
    .map(([, label]) => label);

/** Whether saving this edit would hide a category that is showing now. */
export const isHiding = (initial, form) => Boolean(initial?.isActive) && !form.isActive;

/** A save error the admin can act on. The server reports a clashing name as a 500. */
export const describeSaveError = (err, action) => {
  const status = err?.status;
  if (status === 409) return "A category with that name already exists. Choose another name.";
  if (status === 404) return "That category no longer exists. Reload the page to see the current list.";
  if (!status || status >= 500 || /api request failed/i.test(err?.message || "")) {
    return `We couldn't ${action} the category. Check that no other category has this name, then try again.`;
  }
  return err?.message || `We couldn't ${action} the category.`;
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
