/** The name and email the admin sidebar shows for the signed-in admin. */
export const toSidebarAdmin = (user) => ({
  name: user?.fullName || user?.name || user?.username || "Admin",
  email: user?.email || "",
});
