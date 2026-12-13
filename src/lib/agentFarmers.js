/**
 * The farmers an agent looks after, as rows of the agent's table.
 */

const FARMER_STATUSES = ["verified", "processing", "pending"];

const toFarmerStatus = (status) => {
  const value = String(status || "pending").toLowerCase();
  return FARMER_STATUSES.includes(value) ? value : "pending";
};

/** "Mar 04, 2026"; today when no date is given. */
export const formatRegistrationDate = (date) =>
  new Date(date || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

const registeredOn = (farmer) => {
  const date = farmer.registeredDate || farmer.createdAt || farmer.created_on;
  return date ? formatRegistrationDate(date) : "Unknown";
};

/** The row for a farmer the agent has just registered. */
export const normalizeFarmer = (payload, fallbackData) => {
  const source = payload?.farmer || payload?.data || payload || {};

  return {
    id: source.id || source._id || `temp-${Date.now()}`,
    name: source.fullName || source.name || fallbackData.fullName,
    registeredDate: formatRegistrationDate(),
    location: source.region || source.location || fallbackData.region,
    status: toFarmerStatus(source.status),
    lastActivity: "Just now",
    totalCommission: "₵0.00",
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
      id: source.id || source._id || `farmer-${Date.now()}-${index}`,
      name: source.fullName || source.name || "Unknown Farmer",
      registeredDate: registeredOn(source),
      location: source.region || source.location || "Unknown Region",
      status: toFarmerStatus(source.status),
      lastActivity: source.lastActivity || source.updatedAt || source.lastSeen || "Recently active",
      totalCommission: source.totalCommission || "₵0.00",
      avatarUrl: source.profilePhotoUrl || source.avatarUrl || null,
    };
  });
};
