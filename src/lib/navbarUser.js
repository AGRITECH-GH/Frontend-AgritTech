/** The name and avatar DashboardNavbar shows for the signed-in user. */
export const toNavbarUser = (user) => ({
  name: user?.name || user?.fullName || "Farmer",
  avatarUrl: user?.profilePhotoUrl || user?.avatarUrl || null,
});

/** The initial, name, photo and email the marketplace navbar shows. */
export const toAccountUser = (user) => ({
  initial: (user?.fullName?.[0] || user?.firstName?.[0] || user?.name?.[0] || user?.email?.[0] || "U").toUpperCase(),
  name: user?.fullName || user?.firstName || user?.name || user?.email?.split("@")[0] || "Account",
  avatarUrl: user?.profilePhotoUrl || user?.avatarUrl || user?.profileImage || user?.photoUrl || null,
  email: user?.email,
});

/** How many lines a cart response holds, whichever shape it came in. */
export const countCartItems = (response) => {
  const items =
    response?.cart?.items || response?.items || response?.data?.items || response?.data?.cart?.items || [];
  return Array.isArray(items) ? items.length : 0;
};

/** "99+" past 99. */
export const formatCartCount = (count) => (count > 99 ? "99+" : String(count));

/**
 * Where a navbar search goes. On the marketplace it keeps the other filters
 * (but not the page); elsewhere it starts fresh.
 */
export const buildMarketplaceSearchPath = (location, term) => {
  const params = new URLSearchParams(location.pathname === "/marketplace" ? location.search : "");
  const query = term.trim();
  if (query) params.set("search", query);
  else params.delete("search");
  params.delete("page");
  const search = params.toString();
  return `/marketplace${search ? `?${search}` : ""}`;
};
