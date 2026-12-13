/**
 * The farmers an agent looks after, as rows of the agent's table.
 */
import { formatShortDate } from "@/lib/farmerDashboard";
import { formatCurrency } from "@/lib/orderUtils";

/** What the table shows where the server doesn't say yet. */
export const NOT_AVAILABLE = "—";

/**
 * Verified once FarmBridge has checked their ID; suspended when an admin
 * turned their account off. Older replies may carry a status instead.
 */
const toFarmerStatus = (farmer) => {
  if (farmer.isActive === false) return "suspended";
  if (typeof farmer.isVerified === "boolean") return farmer.isVerified ? "verified" : "pending";
  const status = String(farmer.status || "").toLowerCase();
  return ["verified", "processing", "pending", "suspended"].includes(status) ? status : "pending";
};

/** "4 Mar 2026"; "Unknown" without a date. */
export const formatRegistrationDate = (date) => formatShortDate(date) || "Unknown";

/** The row for a farmer the agent has just registered. */
export const normalizeFarmer = (payload, fallbackData) => {
  const source = payload?.farmer || payload?.data || payload || {};

  return {
    id: source.id || source._id || `temp-${Date.now()}`,
    name: source.fullName || source.name || fallbackData.fullName,
    registeredDate: formatRegistrationDate(source.createdAt || new Date()),
    location: source.region || source.location || fallbackData.region,
    status: toFarmerStatus(source),
    lastActivity: "Just now",
    totalCommission: NOT_AVAILABLE,
    avatarUrl: source.profilePhotoUrl || source.avatarUrl || null,
  };
};

/** The rows for the agent's farmers, from whichever shape the server sent. */
export const normalizeFarmersList = (payload) => {
  const rawList = payload?.farmers || payload?.data?.farmers || payload?.data || (Array.isArray(payload) ? payload : []);
  if (!Array.isArray(rawList)) return [];

  return rawList.map((farmer, index) => {
    const source = farmer || {};
    return {
      id: source.id || source._id || `farmer-${index}`,
      name: source.fullName || source.name || "Unknown Farmer",
      registeredDate: formatRegistrationDate(source.registeredDate || source.createdAt || source.created_on),
      location: source.region || source.location || "Unknown Region",
      status: toFarmerStatus(source),
      lastActivity: source.lastActivity ? formatRegistrationDate(source.lastActivity) : NOT_AVAILABLE,
      totalCommission: source.totalCommission != null ? formatCurrency(source.totalCommission) : NOT_AVAILABLE,
      avatarUrl: source.profilePhotoUrl || source.avatarUrl || null,
    };
  });
};
