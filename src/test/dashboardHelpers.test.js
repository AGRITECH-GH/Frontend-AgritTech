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
  extractUsers,
  formatCurrency,
  formatInteger,
  getListingImageUrl,
  getWeekStart,
  normalizeStatsPayload,
  normalizeUser,
} from "@/lib/adminDashboard";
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
    expect(formatCurrency(1234.5)).toBe("₵1,234.50");
    expect(formatCurrency(null)).toBe("₵0.00");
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
    expect(await blobs[0].text()).toBe('"Name","Email"\n"Ama","ama@x.test"');
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith("blob:csv");
  });
});

describe("admin dashboard figures", () => {
  test("reads the figures from whichever field the server used", () => {
    expect(normalizeStatsPayload({ stats: { totalUsers: 1200, activeListings: 45, platformRevenue: 999.5 } })).toEqual([
      { id: "users", label: "Total Users", value: "1,200", icon: "users", trend: null, trendType: null },
      { id: "listings", label: "Active Listings", value: "45", icon: "tag", trend: null, trendType: null },
      { id: "revenue", label: "Platform Revenue", value: "₵999.50", icon: "dollar", trend: null, trendType: null },
    ]);
    expect(normalizeStatsPayload({ data: { stats: { users: 3, listings: 2, revenue: 1 } } }).map((s) => s.value)).toEqual([
      "3",
      "2",
      "₵1.00",
    ]);
    expect(normalizeStatsPayload(null).map((s) => s.value)).toEqual(["0", "0", "₵0.00"]);
  });

  test("extractUsers finds the list in any of the usual shapes", () => {
    expect(extractUsers([{ id: 1 }])).toEqual([{ id: 1 }]);
    expect(extractUsers({ users: [{ id: 2 }] })).toEqual([{ id: 2 }]);
    expect(extractUsers({ data: { items: [{ id: 3 }] } })).toEqual([{ id: 3 }]);
    expect(extractUsers("nope")).toEqual([]);
  });

  test("normalizeUser makes a table row, active unless told otherwise", () => {
    expect(
      normalizeUser({ id: "u1", fullName: "Ama", email: "a@x.test", role: "FARMER", createdAt: "2026-03-04T10:00:00Z", isActive: true }, 0),
    ).toEqual({
      id: "u1",
      name: "Ama",
      email: "a@x.test",
      role: "FARMER",
      dateJoined: new Date("2026-03-04T10:00:00Z").toLocaleDateString(),
      status: "active",
    });
    expect(normalizeUser({ status: "SUSPENDED" }, 4)).toEqual({
      id: "user-4",
      name: "Unknown User",
      email: "No email",
      role: "UNKNOWN",
      dateJoined: "Unknown",
      status: "suspended",
    });
    expect(normalizeUser({ is_active: false, status: "active" }, 0).status).toBe("suspended");
    expect(normalizeUser({}, 0).status).toBe("suspended");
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
      badge: "REGIONAL FOCUS",
      title: "Top Listing Region: Kumasi",
      description: "Kumasi leads with 2 listings, 1 ahead of the next location.",
      imageUrl: "https://img.test/k.jpg",
    });
  });

  test("says when the top locations are tied", () => {
    expect(buildRegionalFocusFromListings([{ location: "Ho" }, { location: "Accra" }]).description).toBe(
      "Ho has 1 listings and is tied with other regions.",
    );
  });

  test("falls back when no listing has a location", () => {
    expect(buildRegionalFocusFromListings([{ location: "  " }])).toBe(DEFAULT_REGIONAL_FOCUS);
    expect(buildRegionalFocusFromListings(null)).toBe(DEFAULT_REGIONAL_FOCUS);
  });

  test("getListingImageUrl reads the first image in any shape", () => {
    expect(getListingImageUrl({ images: ["https://img.test/a.jpg"] })).toBe("https://img.test/a.jpg");
    expect(getListingImageUrl({ images: [{ url: "https://img.test/b.jpg" }] })).toBe("https://img.test/b.jpg");
    expect(getListingImageUrl({ imageUrl: "https://img.test/c.jpg" })).toBe("https://img.test/c.jpg");
    expect(getListingImageUrl({ images: [{ imageUrl: "https://img.test/d.jpg" }] })).toBeNull();
  });
});

describe("agent's farmers", () => {
  test("normalizeFarmersList turns each farmer into a table row", () => {
    const [ama, unknown] = normalizeFarmersList({
      farmers: [
        { id: "f1", fullName: "Ama", createdAt: "2026-03-04T10:00:00Z", region: "Ashanti", status: "VERIFIED", profilePhotoUrl: "p.jpg" },
        { status: "odd" },
      ],
    });
    expect(ama).toEqual({
      id: "f1",
      name: "Ama",
      registeredDate: "Mar 04, 2026",
      location: "Ashanti",
      status: "verified",
      lastActivity: "Recently active",
      totalCommission: "₵0.00",
      avatarUrl: "p.jpg",
    });
    expect(unknown).toMatchObject({
      name: "Unknown Farmer",
      registeredDate: "Unknown",
      location: "Unknown Region",
      status: "pending",
    });
    expect(unknown.id).toMatch(/^farmer-\d+-1$/);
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
    expect(normalizeFarmer({ farmer: { id: "f9", fullName: "Kofi", status: "PROCESSING" } }, { fullName: "x", region: "Volta" })).toEqual({
      id: "f9",
      name: "Kofi",
      registeredDate: "Dec 13, 2026",
      location: "Volta",
      status: "processing",
      lastActivity: "Just now",
      totalCommission: "₵0.00",
      avatarUrl: null,
    });
    expect(normalizeFarmer(null, { fullName: "Esi", region: "Ho" })).toMatchObject({ name: "Esi", location: "Ho", status: "pending" });
  });
});
