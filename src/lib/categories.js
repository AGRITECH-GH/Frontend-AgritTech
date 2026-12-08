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
