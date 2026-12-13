/**
 * The admin dashboard's figures, users table, weekly listings chart and
 * regional focus card.
 */
import { toNumber } from "@/lib/entities";
import { formatShortDate } from "@/lib/farmerDashboard";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import { formatCurrency } from "@/lib/orderUtils";

export const formatInteger = (value) => toNumber(value).toLocaleString("en-US");

export { formatCurrency };

const NOT_AVAILABLE = { value: "—", trend: "Not available yet" };

/** A figure the server sent, or "—" with a note when it sent none. */
const figure = (value, format) => (value == null ? NOT_AVAILABLE : { value: format(value), trend: null });

/**
 * The three figures at the top. The server counts every listing, whatever
 * its status, and sends no revenue yet.
 */
export const normalizeStatsPayload = (response) => {
  const payload = response?.stats || response?.data?.stats || response || {};

  const totalUsers = payload.totalUsers ?? payload.users ?? payload.userCount ?? payload.totalUser;
  const listings = payload.totalListings ?? payload.listings ?? payload.listingCount;
  const revenue = payload.platformRevenue ?? payload.revenue ?? payload.totalRevenue ?? payload.grossRevenue;

  return [
    { id: "users", label: "Total Users", icon: "users", trendType: null, ...figure(totalUsers, formatInteger) },
    { id: "listings", label: "Total Listings", icon: "tag", trendType: null, ...figure(listings, formatInteger) },
    { id: "revenue", label: "Platform Revenue", icon: "dollar", trendType: null, ...figure(revenue, formatCurrency) },
  ];
};

/** The figures shown until the server answers. */
export const DEFAULT_STATS = normalizeStatsPayload({});

export const extractUsers = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [response.users, response.items, response.data?.users, response.data?.items, response.data];

  return candidates.find(Array.isArray) || [];
};

export const normalizeUser = (user, index) => {
  const activeFromIsActive =
    typeof user.isActive === "boolean"
      ? user.isActive
      : typeof user.is_active === "boolean"
        ? user.is_active
        : undefined;
  const activeFromStatus = typeof user.status === "string" ? user.status.toLowerCase() === "active" : undefined;
  const isActive =
    activeFromIsActive !== undefined ? activeFromIsActive : activeFromStatus !== undefined ? activeFromStatus : false;

  const joinedAt = user.createdAt || user.created_at || user.dateJoined || user.joinedAt || null;
  const dateJoined = formatShortDate(joinedAt) || "Unknown";

  return {
    id: user.id || user._id || `user-${index}`,
    name: user.fullName || user.full_name || user.name || user.username || "Unknown User",
    email: user.email || "No email",
    role: user.role || "UNKNOWN",
    dateJoined,
    status: isActive ? "active" : "suspended",
  };
};

export const getWeekStart = (baseDate) => {
  const date = new Date(baseDate);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + diff);
  return date;
};

export const DEFAULT_CHART_DATA = [
  { day: "Mon", current: 0, previous: 0 },
  { day: "Tue", current: 0, previous: 0 },
  { day: "Wed", current: 0, previous: 0 },
  { day: "Thu", current: 0, previous: 0 },
  { day: "Fri", current: 0, previous: 0 },
  { day: "Sat", current: 0, previous: 0 },
  { day: "Sun", current: 0, previous: 0 },
];

export const buildChartDataFromListings = (listings) => {
  if (!Array.isArray(listings) || listings.length === 0) {
    return DEFAULT_CHART_DATA;
  }

  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const current = [0, 0, 0, 0, 0, 0, 0];
  const previous = [0, 0, 0, 0, 0, 0, 0];

  const now = new Date();
  const currentWeekStart = getWeekStart(now);
  const previousWeekStart = new Date(currentWeekStart);
  previousWeekStart.setDate(previousWeekStart.getDate() - 7);

  listings.forEach((listing) => {
    const createdAt = new Date(
      listing.createdAt || listing.created_at || listing.updatedAt || listing.updated_at || listing.dateCreated || "",
    );

    if (Number.isNaN(createdAt.getTime())) return;

    const normalizedDayIndex = (createdAt.getDay() + 6) % 7;

    if (createdAt >= currentWeekStart) {
      current[normalizedDayIndex] += 1;
      return;
    }

    if (createdAt >= previousWeekStart && createdAt < currentWeekStart) {
      previous[normalizedDayIndex] += 1;
    }
  });

  return labels.map((day, index) => ({
    day,
    current: current[index],
    previous: previous[index],
  }));
};

export const DEFAULT_REGIONAL_FOCUS = {
  badge: "REGIONAL FOCUS",
  title: "No regional listing activity yet",
  description: "Regional insights will appear after listings include location data.",
  imageUrl: null,
};

/** The listing's main photo, whichever shape its images come in. */
export const getListingImageUrl = (listing) => getPrimaryListingImageUrl(listing) || null;

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** "Kumasi" and " kumasi " are the same place. */
const placeKey = (listing) => listing?.location?.trim().toLowerCase() || "";

/** The location with the most listings, and how far it leads the next one. */
export const buildRegionalFocusFromListings = (listings) => {
  if (!Array.isArray(listings) || listings.length === 0) return DEFAULT_REGIONAL_FOCUS;

  const places = new Map();
  listings.forEach((listing) => {
    const key = placeKey(listing);
    if (!key) return;
    const place = places.get(key) || { name: listing.location.trim(), count: 0, listings: [] };
    place.count += 1;
    place.listings.push(listing);
    places.set(key, place);
  });

  const ranked = [...places.values()].sort((a, b) => b.count - a.count);
  if (ranked.length === 0) return DEFAULT_REGIONAL_FOCUS;

  const [top, next] = ranked;
  const lead = top.count - (next?.count || 0);

  return {
    badge: "REGIONAL FOCUS",
    title: `Top Listing Region: ${top.name}`,
    description:
      lead > 0
        ? `${top.name} leads with ${plural(top.count, "listing")}, ${lead} ahead of the next location.`
        : `${top.name} has ${plural(top.count, "listing")} and is tied with other regions.`,
    imageUrl: top.listings.map(getListingImageUrl).find(Boolean) || null,
  };
};
