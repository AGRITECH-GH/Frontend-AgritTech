/**
 * Every order on the platform, as the admin's revenue report lists them.
 */

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** The orders in a reply, whichever shape it has. */
export const extractOrders = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [response.orders, response.items, response.data?.orders, response.data?.items, response.data];
  return candidates.find(Array.isArray) || [];
};

/** The page, page size, total and page count, filling gaps from what was asked. */
export const readOrderPagination = (response, fallbackPage, fallbackLimit, totalItems) => {
  const pagination = response?.pagination || response?.data?.pagination || {};

  const page = toNumber(pagination.page, fallbackPage);
  const limit = toNumber(pagination.limit, fallbackLimit);
  const total = toNumber(pagination.total, totalItems);
  const totalPages = toNumber(pagination.totalPages, Math.max(1, Math.ceil(total / Math.max(1, limit))));

  return { page, limit, total, totalPages };
};

export const formatOrderAmount = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "-";
  return `₵${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatOrderDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
};

export const orderIdOf = (order) => order.id || order._id;

export const orderAmountOf = (order) => order.totalPrice || order.total || order.amount;

export const orderDateOf = (order) => order.createdAt || order.created_at;
