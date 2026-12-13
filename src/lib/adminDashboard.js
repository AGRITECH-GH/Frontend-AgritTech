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
const figure = (value, format) =>
  value == null ? NOT_AVAILABLE : { value: format(value), trend: null };

/**
 * The three figures at the top. The server counts every listing, whatever
 * its status, and sends no revenue yet.
 */
export const normalizeStatsPayload = (response) => {
  const payload = response?.stats || response?.data?.stats || response || {};

  const totalUsers =
    payload.totalUsers ??
    payload.users ??
    payload.userCount ??
    payload.totalUser;
  const listings =
    payload.totalListings ?? payload.listings ?? payload.listingCount;
  const revenue =
    payload.platformRevenue ??
    payload.revenue ??
    payload.totalRevenue ??
    payload.grossRevenue;

  return [
    {
      id: "users",
      label: "Total users",
      icon: "users",
      trendType: null,
      ...figure(totalUsers, formatInteger),
    },
    {
      id: "listings",
      label: "Total listings",
      icon: "tag",
      trendType: null,
      ...figure(listings, formatInteger),
    },
    {
      id: "revenue",
      label: "Platform revenue",
      icon: "dollar",
      trendType: null,
      ...figure(revenue, formatCurrency),
    },
  ];
};

/** The figures shown until the server answers. */
export const DEFAULT_STATS = normalizeStatsPayload({});

/** The figures when the server couldn't be reached. */
export const FAILED_STATS = DEFAULT_STATS.map((stat) => ({
  ...stat,
  value: "—",
  trend: "Couldn't load",
}));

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
      listing.createdAt ||
        listing.created_at ||
        listing.updatedAt ||
        listing.updated_at ||
        listing.dateCreated ||
        "",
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
  badge: "Regional focus",
  region: "",
  title: "No regional listing activity yet",
  description:
    "Regional insights will appear after listings include location data.",
  imageUrl: null,
};

/** The regional card when the listings couldn't be loaded. */
export const FAILED_REGIONAL_FOCUS = {
  ...DEFAULT_REGIONAL_FOCUS,
  title: "Listings couldn't be loaded",
  description: "The busiest region will show here once they load.",
};

/** The listing's main photo, whichever shape its images come in. */
export const getListingImageUrl = (listing) =>
  getPrimaryListingImageUrl(listing) || null;

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** "Kumasi" and " kumasi " are the same place. */
const placeKey = (listing) => listing?.location?.trim().toLowerCase() || "";

/** The location with the most listings, and how far it leads the next one. */
export const buildRegionalFocusFromListings = (listings) => {
  if (!Array.isArray(listings) || listings.length === 0)
    return DEFAULT_REGIONAL_FOCUS;

  const places = new Map();
  listings.forEach((listing) => {
    const key = placeKey(listing);
    if (!key) return;
    const place = places.get(key) || {
      name: listing.location.trim(),
      count: 0,
      listings: [],
    };
    place.count += 1;
    place.listings.push(listing);
    places.set(key, place);
  });

  const ranked = [...places.values()].sort((a, b) => b.count - a.count);
  if (ranked.length === 0) return DEFAULT_REGIONAL_FOCUS;

  const [top, next] = ranked;
  const lead = top.count - (next?.count || 0);

  return {
    badge: "Regional focus",
    region: top.name,
    title: `${top.name} has the most listings`,
    description:
      lead > 0
        ? `${top.name} leads with ${plural(top.count, "listing")}, ${lead} ahead of the next location.`
        : `${top.name} has ${plural(top.count, "listing")} and is tied with other regions.`,
    imageUrl: top.listings.map(getListingImageUrl).find(Boolean) || null,
  };
};

/** "2026-12-13", for the report's file name. */
const isoDay = (date) => date.toISOString().slice(0, 10);

export const reportFileName = (date) =>
  `farmbridge-admin-report-${isoDay(date)}.csv`;

/** The rows of the overview's CSV report. */
export const buildDashboardReportRows = ({
  generatedAt,
  stats,
  chartData,
  regionalFocus,
  users,
  usersFailed,
}) => [
  ["Report generated", generatedAt],
  [""],
  ["Summary"],
  ...stats.map((item) => [item.label, item.value]),
  [""],
  ["New listings", "This week", "Last week"],
  ...chartData.map((item) => [item.day, item.current, item.previous]),
  [""],
  ["Regional focus", regionalFocus?.title || "N/A"],
  ["Regional notes", regionalFocus?.description || "N/A"],
  [""],
  ["Users"],
  ...(usersFailed
    ? [["Couldn't be loaded"]]
    : [
        ["Name", "Email", "Role", "Status", "Date joined"],
        ...users.map((user) => [
          user.name,
          user.email,
          user.role,
          user.isActive ? "Active" : "Suspended",
          formatShortDate(user.joinedAt) || "Unknown",
        ]),
      ]),
];

/** Whether any day has a new listing. */
export const hasListingActivity = (chartData) =>
  chartData.some((day) => day.current > 0 || day.previous > 0);

/** Which parts of the overview didn't load, when some did. */
export const describeOverviewGaps = ({ statsFailed, listingsFailed }) => {
  if (statsFailed && listingsFailed) return null;
  if (statsFailed) return "The figures couldn't be loaded.";
  if (listingsFailed)
    return "Listings couldn't be loaded, so the chart and regional focus are empty.";
  return null;
};
