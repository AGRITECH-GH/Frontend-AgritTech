import { roleBadgeClass, roleLabel } from "@/lib/adminUsers";

const BADGE_CLASS = "rounded-full px-2 py-1 text-xs font-semibold";

export const RoleBadge = ({ role }) => (
  <span className={`${BADGE_CLASS} ${roleBadgeClass(role)}`}>{roleLabel(role)}</span>
);

export const ActiveBadge = ({ isActive }) => (
  <span
    className={`${BADGE_CLASS} ${
      isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
    }`}
  >
    {isActive ? "Active" : "Inactive"}
  </span>
);

export const VerifiedBadge = ({ isVerified }) => (
  <span
    className={`${BADGE_CLASS} ${
      isVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
    }`}
  >
    {isVerified ? "Verified" : "Unverified"}
  </span>
);
