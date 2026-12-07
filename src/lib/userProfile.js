// Facts about the signed-in user that the account pages show.

const roleOf = (user) => String(user?.role || "").toUpperCase();

export const hasRole = (user, role) => roleOf(user) === role;

/** "Farmer" for FARMER; "User" when there is no role. */
export const getDisplayRole = (user) => {
  const role = roleOf(user);
  if (!role) return "User";
  return role.charAt(0) + role.slice(1).toLowerCase();
};

export const isEmailVerified = (user) =>
  Boolean(user?.isVerified ?? user?.isEmailVerified ?? user?.emailVerified ?? user?.verified);

export const getProfilePhotoUrl = (user) =>
  user?.profilePhotoUrl || user?.avatarUrl || user?.profileImage || user?.photoUrl || null;

/** Every field a profile photo may be stored under, cleared. */
export const CLEARED_PROFILE_PHOTO = {
  profilePhotoUrl: null,
  avatarUrl: null,
  profileImage: null,
  photoUrl: null,
};

const MAX_INITIALS = 2;

/** Up to two initials from the user's name: "Ama Mensah" → "AM". */
export const getInitials = (user) =>
  (user?.fullName || user?.name || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
