import {
  EMPTY_LISTING_FILTERS,
  describeAdminListingPrice,
  describeAvailable,
  describeListingCount,
  describeListingType,
  describeListingsLoadError,
  hasActiveFilters,
  normalizeAdminListings,
  toListingsQuery,
} from "@/lib/adminListings";

const filters = (overrides) => ({ ...EMPTY_LISTING_FILTERS, ...overrides });

describe("toListingsQuery", () => {
  test("leaves out empty filters and trims typed ones", () => {
    expect(toListingsQuery(filters({ search: "  maize ", location: " " }), 2, 10)).toEqual({
      search: "maize",
      category: undefined,
      listingType: undefined,
      location: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      page: 2,
      limit: 10,
    });
  });

  test("sends prices as numbers", () => {
    expect(toListingsQuery(filters({ minPrice: "5", maxPrice: "12.5" }), 1, 20)).toEqual(
      expect.objectContaining({ minPrice: 5, maxPrice: 12.5 }),
    );
  });

  test("leaves out a price range that doesn't make sense", () => {
    for (const range of [{ minPrice: "50", maxPrice: "5" }, { minPrice: "-1" }]) {
      const query = toListingsQuery(filters(range), 1, 20);
      expect(query.minPrice).toBeUndefined();
      expect(query.maxPrice).toBeUndefined();
    }
  });
});

describe("hasActiveFilters", () => {
  test("ignores blank values", () => {
    expect(hasActiveFilters(filters({ search: "  " }))).toBe(false);
    expect(hasActiveFilters(filters({ listingType: "SELL" }))).toBe(true);
  });
});

describe("normalizeAdminListings", () => {
  test("links a listing with an id to its marketplace page", () => {
    const [withId, withoutId] = normalizeAdminListings([{ id: "a b", title: "A" }, { title: "B" }]);
    expect(withId.path).toBe("/marketplace/a%20b");
    expect(withoutId.path).toBe("");
    expect(withoutId.id).toBe("listing-1");
  });
});

describe("wording", () => {
  test("describes listing types in plain words", () => {
    expect(describeListingType("SELL")).toBe("For sale");
    expect(describeListingType("barter")).toBe("Barter only");
    expect(describeListingType("BOTH")).toBe("Sale or barter");
    expect(describeListingType("AUCTION")).toBe("AUCTION");
  });

  test("formats price and stock with readable units", () => {
    const listing = { pricePerUnit: 12.5, unit: "CRATE", quantityAvailable: 3 };
    expect(describeAdminListingPrice(listing)).toBe("GH₵12.50 / crate");
    expect(describeAvailable(listing)).toBe("3 crates");
    expect(describeAvailable({ ...listing, quantityAvailable: 1 })).toBe("1 crate");
    expect(describeAvailable({ ...listing, unit: "KG" })).toBe("3 kg");
  });

  test("counts listings", () => {
    expect(describeListingCount(1)).toBe("1 active listing");
    expect(describeListingCount(0)).toBe("0 active listings");
  });

  test("explains load errors without the server's wording", () => {
    expect(describeListingsLoadError({ status: 500, message: "Internal server error" })).toBe(
      "We couldn't load the listings. Please try again.",
    );
    expect(describeListingsLoadError(new TypeError("Failed to fetch"))).toMatch(/couldn't reach FarmBridge/);
  });
});
