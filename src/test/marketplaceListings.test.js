import {
  countActiveFilters,
  describeListingPrice,
  describeMinimumOrder,
  formatUnit,
  getSortOptions,
  isSoldOut,
  readMarketplaceParams,
  toMarketplaceSearch,
  describePriceRangeProblem,
  readListingsPage,
  sortListings,
  toListingsQuery,
  toMarketplaceJsonLd,
} from "@/lib/marketplaceListings";
import { extractCategories } from "@/lib/categories";

const listings = [
  { id: "a", pricePerUnit: "12.5", createdAt: "2026-01-05" },
  { id: "b", pricePerUnit: "8", createdAt: "2026-01-07" },
  { id: "c", pricePerUnit: "oops", createdAt: "2026-01-06" },
];

describe("sortListings", () => {
  test("orders newest first by default", () => {
    expect(sortListings(listings, "newest").map((l) => l.id)).toEqual(["b", "c", "a"]);
  });

  test("orders by price, treating an unreadable price as 0", () => {
    expect(sortListings(listings, "price-asc").map((l) => l.id)).toEqual(["c", "b", "a"]);
    expect(sortListings(listings, "price-desc").map((l) => l.id)).toEqual(["a", "b", "c"]);
  });

  test("leaves the input untouched", () => {
    sortListings(listings, "price-asc");
    expect(listings.map((l) => l.id)).toEqual(["a", "b", "c"]);
  });
});

describe("describePriceRangeProblem", () => {
  const check = (minPrice, maxPrice) => describePriceRangeProblem({ minPrice, maxPrice });

  test("accepts empty, one-sided and ordered ranges", () => {
    expect(check("", "")).toBe("");
    expect(check(" 5 ", "")).toBe("");
    expect(check("5", "5")).toBe("");
  });

  test("names what is wrong", () => {
    expect(check("abc", "")).toBe("Please enter valid price values");
    expect(check("-1", "")).toBe("Price values cannot be negative");
    expect(check("9", "3")).toBe("Minimum price cannot be greater than maximum price");
  });
});

describe("toListingsQuery", () => {
  test("drops empty filters and maps region to location", () => {
    expect(
      toListingsQuery({ search: "", filters: { category: "c1", region: "Oti", minPrice: "", maxPrice: "9" }, page: 2 }),
    ).toEqual({ search: undefined, category: "c1", location: "Oti", minPrice: undefined, maxPrice: "9", page: 2, limit: 12 });
  });
});

describe("readListingsPage", () => {
  test("reads the API's paging", () => {
    const page = readListingsPage({ listings, pagination: { page: 2, limit: 12, total: 30, totalPages: 3 } }, 2);
    expect(page.pagination).toEqual({ page: 2, limit: 12, total: 30, totalPages: 3 });
  });

  test("fills in paging the API left out", () => {
    expect(readListingsPage({ listings }, 4).pagination).toEqual({ page: 4, limit: 12, total: 3, totalPages: 1 });
    expect(readListingsPage(null, 1)).toEqual({ listings: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 1 } });
  });
});

describe("toMarketplaceJsonLd", () => {
  test("lists each listing with its address", () => {
    const ld = toMarketplaceJsonLd([{ id: "a", title: "Okra" }, { id: "", name: "Yam" }], "https://fb.test");
    expect(ld.url).toBe("https://fb.test/marketplace");
    expect(ld.mainEntity.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, url: "https://fb.test/marketplace/a", name: "Okra" },
      { "@type": "ListItem", position: 2, url: undefined, name: "Yam" },
    ]);
  });
});

describe("extractCategories", () => {
  test("finds the list in the shapes the API has used", () => {
    const list = [{ id: "c" }];
    expect(extractCategories(list)).toBe(list);
    expect(extractCategories({ categories: list })).toBe(list);
    expect(extractCategories({ data: { items: list } })).toBe(list);
    expect(extractCategories({ data: list })).toBe(list);
    expect(extractCategories(null)).toEqual([]);
  });
});

describe("marketplace address", () => {
  test("reads search, filters, page and sort", () => {
    expect(readMarketplaceParams("?search=%20okra%20&category=c1&region=Oti&minPrice=2&maxPrice=9.5&page=3&sort=price-asc")).toEqual({
      search: "okra",
      filters: { category: "c1", region: "Oti", minPrice: "2", maxPrice: "9.5" },
      page: 3,
      sort: "price-asc",
    });
  });

  test("falls back to defaults for nonsense", () => {
    expect(readMarketplaceParams("?minPrice=abc&maxPrice=-1&page=0&sort=random")).toEqual({
      search: "",
      filters: { category: "", region: "", minPrice: "", maxPrice: "" },
      page: 1,
      sort: "newest",
    });
  });

  test("writes only what differs from the defaults, and reads back the same", () => {
    expect(toMarketplaceSearch({})).toBe("");
    const view = { search: "okra", filters: { category: "", region: "Oti", minPrice: "", maxPrice: "9" }, page: 2, sort: "price-desc" };
    const search = toMarketplaceSearch(view);
    expect(search).toBe("?search=okra&region=Oti&maxPrice=9&page=2&sort=price-desc");
    expect(readMarketplaceParams(search)).toEqual(view);
  });

  test("counts filters that narrow results", () => {
    expect(countActiveFilters({ category: "c", region: "", minPrice: "1", maxPrice: "" })).toBe(2);
  });
});

describe("getSortOptions", () => {
  test("marks price sorts as page-only when there are more pages", () => {
    expect(getSortOptions(1).map((o) => o.label)).toEqual(["Newest", "Price: Low to High", "Price: High to Low"]);
    expect(getSortOptions(2).map((o) => o.label)).toEqual([
      "Newest",
      "Price: Low to High (this page)",
      "Price: High to Low (this page)",
    ]);
  });
});

describe("listing card wording", () => {
  test("prices per unit in plain words", () => {
    expect(formatUnit("KG")).toBe("kg");
    expect(formatUnit("LITRE")).toBe("litre");
    expect(formatUnit("")).toBe("");
    expect(describeListingPrice({ pricePerUnit: "1250", unit: "BAG" })).toBe("GH₵1,250.00 / bag");
    expect(describeListingPrice({ pricePerUnit: "3" })).toBe("GH₵3.00");
  });

  test("names a minimum order only when there is one", () => {
    expect(describeMinimumOrder({ minimumOrderQty: "5", unit: "CRATE" })).toBe("Min. order 5 crate");
    expect(describeMinimumOrder({ minimumOrderQty: "1", unit: "KG" })).toBe("");
    expect(describeMinimumOrder({})).toBe("");
  });

  test("calls a listing sold out only when its stock is known to be gone", () => {
    expect(isSoldOut({ quantityAvailable: "0" })).toBe(true);
    expect(isSoldOut({ quantityAvailable: "0.5" })).toBe(false);
    expect(isSoldOut({})).toBe(false);
  });
});
