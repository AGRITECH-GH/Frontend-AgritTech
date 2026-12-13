/** Where each role lands when it has nowhere more specific to go. */
const HOME_BY_ROLE = {
  ADMIN: "/admin/dashboard",
  AGENT: "/agent/dashboard",
  BUYER: "/marketplace",
  FARMER: "/farmer/dashboard",
};
const DEFAULT_HOME = HOME_BY_ROLE.FARMER;

export const getHomePath = (role) => HOME_BY_ROLE[role] || DEFAULT_HOME;

const ACCOUNT_NAMES = { BUYER: "buyer", FARMER: "farmer", AGENT: "agent", ADMIN: "admin" };

/** "That page is for buyer accounts." */
export const describeWrongRole = (allowedRoles) =>
  `That page is for ${allowedRoles.map((role) => ACCOUNT_NAMES[role] || String(role).toLowerCase()).join(" or ")} accounts.`;
