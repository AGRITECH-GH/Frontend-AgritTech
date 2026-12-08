/** Reads the category list out of the shapes the categories endpoint has used. */
export const extractCategories = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [
    response.categories,
    response.items,
    response.data?.categories,
    response.data?.items,
    response.data,
  ];

  return candidates.find(Array.isArray) || [];
};

export const getCategoryId = (category) => String(category?.id || category?._id || "").trim();

export const getCategoryIcon = (category) => String(category?.iconUrl || category?.icon_url || "").trim();

const byName = (a, b) => String(a?.name || "").localeCompare(String(b?.name || ""), undefined, { sensitivity: "base" });

/** Categories sorted by name, case ignored. */
export const sortCategoriesByName = (categories) => [...(categories || [])].sort(byName);

/**
 * Top-level categories and their subcategories as one list, each parent
 * followed by its children, both sorted by name. Each entry keeps the
 * category, its depth (0 or 1) and, for a subcategory, its parent.
 */
export const flattenCategories = (categories) =>
  sortCategoriesByName(categories).flatMap((category) => [
    { category, depth: 0, parent: null },
    ...sortCategoriesByName(category?.children).map((child) => ({ category: child, depth: 1, parent: category })),
  ]);

/** What a category select shows: "Vegetables" or "Vegetables › Leafy greens". */
export const describeCategoryOption = ({ category, parent }) =>
  parent ? `${parent?.name || "Unknown"} › ${category?.name || "Unknown"}` : category?.name || "Unknown";

export const ICON_HOST = "res.cloudinary.com";

/**
 * Why an icon address can't be used, or "" when it can. The site's security
 * policy only loads images from Cloudinary, so icons from anywhere else
 * would never show.
 */
export const describeIconUrlProblem = (value) => {
  const text = String(value || "").trim();
  if (!text) return "";
  let url;
  try {
    url = new URL(text);
  } catch {
    url = null;
  }
  if (!url || url.protocol !== "https:" || url.hostname !== ICON_HOST) {
    return `Use an image hosted on Cloudinary: an address starting with https://${ICON_HOST}/.`;
  }
  return "";
};
