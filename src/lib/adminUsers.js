/**
 * Helpers for the admin user management page: reading the users API
 * response, building its query, and badge styles.
 */

export const USER_ROLES = ["FARMER", "BUYER", "AGENT", "ADMIN"];

const ROLE_LABELS = { FARMER: "Farmer", BUYER: "Buyer", AGENT: "Agent", ADMIN: "Admin" };

/** "FARMER" -> "Farmer"; unknown roles keep their code. */
export const roleLabel = (role) => ROLE_LABELS[String(role || "").toUpperCase()] || role;
export const PAGE_SIZE_OPTIONS = [10, 20, 50];
export const DEFAULT_PAGE_SIZE = 20;

export const EMPTY_FILTERS = { search: "", role: "", isActive: "" };

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const extractUsers = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [
    response.users,
    response.items,
    response.data?.users,
    response.data?.items,
    response.data,
  ];

  return candidates.find(Array.isArray) || [];
};

export const getUsersPagination = (response, fallbackPage, fallbackLimit, totalItems) => {
  const pagination = response?.pagination || response?.data?.pagination || {};

  const page = toNumber(pagination.page, fallbackPage);
  const limit = toNumber(pagination.limit, fallbackLimit);
  const total = toNumber(pagination.total, totalItems);
  const totalPages = toNumber(
    pagination.totalPages,
    Math.max(1, Math.ceil(total / Math.max(1, limit))),
  );

  return { page, limit, total, totalPages };
};

const readIsActive = (user) => {
  if (typeof user.isActive === "boolean") return user.isActive;
  if (typeof user.status === "string") return user.status.toLowerCase() === "active";
  return false;
};

export const normalizeUser = (user, index) => ({
  id: user.id || user._id || `user-${index}`,
  name: user.fullName || user.name || user.username || "Unknown User",
  email: user.email || "No email",
  role: user.role || "UNKNOWN",
  isActive: readIsActive(user),
  isVerified: Boolean(user.isVerified ?? user.verified ?? user.emailVerified ?? false),
  joinedAt: user.createdAt || user.dateJoined || user.joinedAt || null,
});

/** The "isActive" filter is "", "true" or "false" in the select. */
const toIsActiveParam = (value) => (value === "" ? undefined : value === "true");

export const toUsersQuery = ({ filters, page, limit }) => ({
  role: filters.role || undefined,
  isActive: toIsActiveParam(filters.isActive),
  search: filters.search.trim() || undefined,
  page,
  limit,
});

export const formatJoinedDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
};

const ROLE_BADGE_CLASSES = {
  FARMER: "bg-green-50 text-green-700",
  BUYER: "bg-blue-50 text-blue-700",
  AGENT: "bg-purple-50 text-purple-700",
  ADMIN: "bg-orange-50 text-orange-700",
};

export const roleBadgeClass = (role) =>
  ROLE_BADGE_CLASSES[String(role || "").toUpperCase()] || "bg-gray-100 text-gray-700";

export const EMPTY_EDIT_FORM = { role: "BUYER", isActive: true, isVerified: false };

export const editFormFor = (user) => ({
  role: String(user?.role || "BUYER").toUpperCase(),
  isActive: Boolean(user?.isActive),
  isVerified: Boolean(user?.isVerified),
});
