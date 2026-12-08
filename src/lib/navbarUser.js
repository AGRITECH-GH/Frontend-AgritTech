/** The name and avatar DashboardNavbar shows for the signed-in user. */
export const toNavbarUser = (user) => ({
  name: user?.name || user?.fullName || "Farmer",
  avatarUrl: user?.profilePhotoUrl || user?.avatarUrl || null,
});
