/**
 * Pins down the shared dashboard helpers: general value helpers, CSV
 * download, the admin dashboard's figures, chart and region card, and the
 * agent's farmer list.
 */
import {
  buildChartDataFromListings,
  buildRegionalFocusFromListings,
  DEFAULT_CHART_DATA,
  DEFAULT_REGIONAL_FOCUS,
  formatCurrency,
  formatInteger,
  getListingImageUrl,
  getWeekStart,
  normalizeStatsPayload,
  describeOverviewGaps,
  FAILED_STATS,
  hasListingActivity,
} from "@/lib/adminDashboard";
import { buildDashboardReportRows, reportFileName } from "@/lib/adminReport";
import {
  csvEscape,
  triggerCsvDownload,
} from "@/lib/csvDownload";
import {
  getIdentifier,
  isOwnedByUser,
  toArray,
  toNumber,
} from "@/lib/entities";
import {
  normalizeFarmer,
  normalizeFarmersList,
} from "@/lib/agentFarmers";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("value helpers", () => {
  test("toArray keeps arrays and drops anything else", () => {
    expect(toArray([1])).toEqual([1]);
    expect(toArray({ length: 1 })).toEqual([]);
    expect(toArray(null)).toEqual([]);
  });

  test("toNumber reads numbers and numeric text, else 0", () => {
    expect(toNumber("12.5")).toBe(12.5);
    expect(toNumber("abc")).toBe(0);
    expect(toNumber(Infinity)).toBe(0);
    expect(toNumber(undefined)).toBe(0);
  });

  test("formatInteger and formatCurrency", () => {
    expect(formatInteger("12345")).toBe("12,345");
    expect(formatCurrency(1234.5)).toBe("GH₵1,234.50");
    expect(formatCurrency(null)).toBe("GH₵0.00");
  });

  test("getIdentifier tries id, _id, userId then ownerId", () => {
    expect(getIdentifier({ id: "a", _id: "b" })).toBe("a");
    expect(getIdentifier({ _id: "b" })).toBe("b");
    expect(getIdentifier({ userId: "c" })).toBe("c");
    expect(getIdentifier({ ownerId: "d" })).toBe("d");
    expect(getIdentifier(null)).toBeNull();
  });

  test("isOwnedByUser finds the owner wherever the listing names them", () => {
    expect(isOwnedByUser({ owner: { id: "u1" } }, "u1")).toBe(true);
    expect(isOwnedByUser({ sellerId: "u1" }, "u1")).toBe(true);
    expect(isOwnedByUser({ seller: { _id: "u1" } }, "u1")).toBe(true);
    expect(isOwnedByUser({ farmer: { id: "u1" } }, "u1")).toBe(true);
    expect(isOwnedByUser({ sellerId: "u2" }, "u1")).toBe(false);
    expect(isOwnedByUser({ sellerId: "u1" }, null)).toBe(false);
  });
});

describe("CSV download", () => {
  test("csvEscape quotes every value and doubles inner quotes", () => {
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape(null)).toBe('""');
    expect(csvEscape(3)).toBe('"3"');
  });

  test("text a spreadsheet would run as a formula gets an apostrophe", () => {
    expect(csvEscape('=HYPERLINK("http://x.test","click")')).toBe('"\'=HYPERLINK(""http://x.test"",""click"")"');
    expect(csvEscape("+233 24 000 0000")).toBe(`"'+233 24 000 0000"`);
    expect(csvEscape("-5")).toBe(`"'-5"`);
    expect(csvEscape("@me")).toBe(`"'@me"`);
    expect(csvEscape(-5)).toBe('"-5"');
    expect(csvEscape("Ama Mensah")).toBe('"Ama Mensah"');
  });

  test("triggerCsvDownload saves the rows under the given name", async () => {
    const blobs = [];
    window.URL.createObjectURL = vi.fn((blob) => {
      blobs.push(blob);
      return "blob:csv";
    });
    window.URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      expect(this.download).toBe("users.csv");
      expect(this.href).toBe("blob:csv");
    });

    triggerCsvDownload("users.csv", ["Name", "Email"], [["Ama", "ama@x.test"]]);

    expect(click).toHaveBeenCalledTimes(1);
    // Starts with the UTF-8 marker Excel looks for
    const bytes = new Uint8Array(await blobs[0].arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes.slice(3))).toBe('"Name","Email"\n"Ama","ama@x.test"');
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith("blob:csv");
  });
});

describe("admin dashboard figures", () => {
  test("reads the figures from whichever field the server used", () => {
    expect(normalizeStatsPayload({ stats: { totalUsers: 1200, totalListings: 45, platformRevenue: 999.5 } })).toEqual([
      { id: "users", label: "Total users", value: "1,200", icon: "users", trend: null, trendType: null },
      { id: "listings", label: "Total listings", value: "45", icon: "tag", trend: null, trendType: null },
      { id: "revenue", label: "Platform revenue", value: "GH₵999.50", icon: "dollar", trend: null, trendType: null },
    ]);
    expect(normalizeStatsPayload({ data: { stats: { users: 3, listings: 2, revenue: 1 } } }).map((s) => s.value)).toEqual([
      "3",
      "2",
      "GH₵1.00",
    ]);
  });

  test("a figure the server doesn't send says it isn't available, rather than 0", () => {
    // What the server sends today: no revenue
    const [users, listings, revenue] = normalizeStatsPayload({ stats: { totalUsers: 0, totalListings: 9, totalOrders: 4 } });
    expect(users).toMatchObject({ value: "0", trend: null });
    expect(listings).toMatchObject({ label: "Total listings", value: "9" });
    expect(revenue).toMatchObject({ value: "—", trend: "Not available yet" });
    expect(normalizeStatsPayload(null).map((s) => s.value)).toEqual(["—", "—", "—"]);
  });

  test("figures that couldn't be loaded say so", () => {
    expect(FAILED_STATS.map((s) => [s.label, s.value, s.trend])).toEqual([
      ["Total users", "—", "Couldn't load"],
      ["Total listings", "—", "Couldn't load"],
      ["Platform revenue", "—", "Couldn't load"],
    ]);
  });

  test("names the part of the overview that didn't load, when the other did", () => {
    expect(describeOverviewGaps({ statsFailed: true, listingsFailed: false })).toBe("The figures couldn't be loaded.");
    expect(describeOverviewGaps({ statsFailed: false, listingsFailed: true })).toMatch(/^Listings couldn't be loaded/);
    expect(describeOverviewGaps({ statsFailed: true, listingsFailed: true })).toBeNull();
    expect(describeOverviewGaps({ statsFailed: false, listingsFailed: false })).toBeNull();
  });
});

describe("admin report", () => {
  const base = {
    generatedAt: "2026-12-13T10:00:00.000Z",
    stats: normalizeStatsPayload({ stats: { totalUsers: 5, totalListings: 2 } }),
    chartData: DEFAULT_CHART_DATA,
    regionalFocus: DEFAULT_REGIONAL_FOCUS,
  };

  test("is named by the day it was made", () => {
    expect(reportFileName(new Date("2026-12-13T10:00:00Z"))).toBe("farmbridge-admin-report-2026-12-13.csv");
  });

  test("lists the figures, the week's listings, the region and the users", () => {
    const rows = buildDashboardReportRows({
      ...base,
      users: [{ name: "Ama", email: "a@x.test", role: "FARMER", isActive: false, joinedAt: "2026-03-04T10:00:00Z" }],
    });
    expect(rows).toContainEqual(["Total users", "5"]);
    expect(rows).toContainEqual(["New listings", "This week", "Last week"]);
    expect(rows).toContainEqual(["Regional focus", "No regional listing activity yet"]);
    expect(rows).toContainEqual(["Ama", "a@x.test", "FARMER", "Suspended", "4 Mar 2026"]);
  });

  test("says when the users couldn't be loaded", () => {
    const rows = buildDashboardReportRows({ ...base, users: [], usersFailed: true });
    expect(rows.slice(-2)).toEqual([["Users"], ["Couldn't be loaded"]]);
  });
});

describe("admin listings chart", () => {
  test("getWeekStart is the Monday of the week, at midnight", () => {
    const start = getWeekStart(new Date(2026, 11, 13, 15, 0)); // Sunday
    expect([start.getFullYear(), start.getMonth(), start.getDate(), start.getHours()]).toEqual([2026, 11, 7, 0]);
    expect(getWeekStart(new Date(2026, 11, 7, 9)).getDate()).toBe(7);
  });

  test("counts listings per weekday for this week and last week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 12)); // Wednesday
    const data = buildChartDataFromListings([
      { createdAt: new Date(2026, 11, 8, 9).toISOString() }, // this Tuesday
      { created_at: new Date(2026, 11, 8, 18).toISOString() }, // this Tuesday
      { updatedAt: new Date(2026, 11, 1, 9).toISOString() }, // last Tuesday
      { createdAt: new Date(2026, 10, 20).toISOString() }, // too old
      { createdAt: "not a date" },
    ]);
    expect(data.find((d) => d.day === "Tue")).toEqual({ day: "Tue", current: 2, previous: 1 });
    expect(data.map((d) => d.day)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(data.reduce((sum, d) => sum + d.current + d.previous, 0)).toBe(3);
  });

  test("no listings give an empty week", () => {
    expect(buildChartDataFromListings([])).toBe(DEFAULT_CHART_DATA);
    expect(hasListingActivity(DEFAULT_CHART_DATA)).toBe(false);
    expect(hasListingActivity([{ day: "Mon", current: 0, previous: 1 }])).toBe(true);
  });
});

describe("admin regional focus", () => {
  test("names the location with the most listings and its lead", () => {
    expect(
      buildRegionalFocusFromListings([
        { location: "Kumasi", images: [{ url: "https://img.test/k.jpg" }] },
        { location: " Kumasi " },
        { location: "Tamale" },
      ]),
    ).toEqual({
      badge: "Regional focus",
      region: "Kumasi",
      title: "Kumasi has the most listings",
      description: "Kumasi leads with 2 listings, 1 ahead of the next location.",
      imageUrl: "https://img.test/k.jpg",
    });
  });

  test("says when the top locations are tied", () => {
    expect(buildRegionalFocusFromListings([{ location: "Ho" }, { location: "Accra" }]).description).toBe(
      "Ho has 1 listing and is tied with other regions.",
    );
  });

  test("counts a place however it's capitalised, and finds a photo among its listings", () => {
    const focus = buildRegionalFocusFromListings([
      { location: "Kumasi" },
      { location: "kumasi", images: [{ imageUrl: "https://img.test/k.jpg", isPrimary: true }] },
      { location: "Tamale" },
    ]);
    expect(focus.title).toBe("Kumasi has the most listings");
    expect(focus.description).toBe("Kumasi leads with 2 listings, 1 ahead of the next location.");
    expect(focus.imageUrl).toBe("https://img.test/k.jpg");
  });

  test("has no photo when none of the place's listings has one", () => {
    expect(buildRegionalFocusFromListings([{ location: "Ho" }]).imageUrl).toBeNull();
  });

  test("falls back when no listing has a location", () => {
    expect(buildRegionalFocusFromListings([{ location: "  " }])).toBe(DEFAULT_REGIONAL_FOCUS);
    expect(buildRegionalFocusFromListings(null)).toBe(DEFAULT_REGIONAL_FOCUS);
  });

  test("getListingImageUrl reads the first image in any shape", () => {
    expect(getListingImageUrl({ images: ["https://img.test/a.jpg"] })).toBe("https://img.test/a.jpg");
    expect(getListingImageUrl({ images: [{ url: "https://img.test/b.jpg" }] })).toBe("https://img.test/b.jpg");
    expect(getListingImageUrl({ imageUrl: "https://img.test/c.jpg" })).toBe("https://img.test/c.jpg");
    expect(getListingImageUrl({ images: [{ imageUrl: "https://img.test/d.jpg" }] })).toBe("https://img.test/d.jpg");
    expect(getListingImageUrl({ images: [] })).toBeNull();
  });
});

describe("agent's farmers", () => {
  test("normalizeFarmersList turns each farmer the server sends into a table row", () => {
    const [ama, kofi, esi] = normalizeFarmersList({
      farmers: [
        { id: "f1", fullName: "Ama", createdAt: "2026-03-04T10:00:00Z", region: "Ashanti", isVerified: true, isActive: true },
        { id: "f2", fullName: "Kofi", createdAt: "2026-05-01T10:00:00Z", region: "Volta", isVerified: false, isActive: true },
        { id: "f3", fullName: "Esi", isVerified: true, isActive: false },
      ],
    });
    expect(ama).toEqual({
      id: "f1",
      name: "Ama",
      registeredDate: "4 Mar 2026",
      location: "Ashanti",
      status: "verified",
      lastActivity: "—",
      totalCommission: "—",
      avatarUrl: null,
    });
    expect(kofi.status).toBe("pending");
    expect(esi).toMatchObject({ status: "suspended", registeredDate: "Unknown", location: "Unknown Region" });
  });

  test("uses activity, commission and an older status field when they're sent", () => {
    const [farmer] = normalizeFarmersList([
      { id: "f1", status: "PROCESSING", lastActivity: "2026-12-10T08:00:00Z", totalCommission: 1250, profilePhotoUrl: "p.jpg" },
    ]);
    expect(farmer).toMatchObject({
      status: "processing",
      lastActivity: "10 Dec 2026",
      totalCommission: "GH₵1,250.00",
      avatarUrl: "p.jpg",
    });
    expect(normalizeFarmersList([{ status: "odd" }])[0]).toMatchObject({ status: "pending", name: "Unknown Farmer" });
  });

  test("normalizeFarmersList finds the list in any of the usual shapes", () => {
    expect(normalizeFarmersList([{ id: "a" }])).toHaveLength(1);
    expect(normalizeFarmersList({ data: { farmers: [{ id: "a" }] } })).toHaveLength(1);
    expect(normalizeFarmersList({ data: [] })).toEqual([]);
    expect(normalizeFarmersList(null)).toEqual([]);
  });

  test("normalizeFarmer makes a row for a farmer just registered", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-13T10:00:00Z"));
    expect(normalizeFarmer({ farmer: { id: "f9", fullName: "Kofi", isVerified: false } }, { fullName: "x", region: "Volta" })).toEqual({
      id: "f9",
      name: "Kofi",
      registeredDate: "13 Dec 2026",
      location: "Volta",
      status: "pending",
      lastActivity: "Just now",
      totalCommission: "—",
      avatarUrl: null,
    });
    expect(normalizeFarmer(null, { fullName: "Esi", region: "Ho" })).toMatchObject({ name: "Esi", location: "Ho", status: "pending" });
  });
});
