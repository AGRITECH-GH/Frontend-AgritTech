import {
  extractListing,
  formatListingPrice,
  getListingCategoryId,
  getListingCategoryName,
  getListingSpecifications,
  pickSimilarListings,
  toProductJsonLd,
} from "@/lib/listingDetails";

describe("listingDetails", () => {
  test("finds the listing wherever the API puts it", () => {
    expect(extractListing({ listing: { id: 1 } })).toEqual({ id: 1 });
    expect(extractListing({ data: { listing: { id: 2 } } })).toEqual({ id: 2 });
    expect(extractListing(null)).toBeNull();
  });

  test("formats prices, with a zero fallback", () => {
    expect(formatListingPrice("12.5")).toBe("GH₵12.50");
    expect(formatListingPrice("abc")).toBe("GH₵0.00");
  });

  test("reads the category name and id from either shape", () => {
    expect(getListingCategoryName({ category: { id: "c1", name: "Grains" } })).toBe("Grains");
    expect(getListingCategoryName({ categoryName: "Fruit" })).toBe("Fruit");
    expect(getListingCategoryId({ category: { id: "c1" } })).toBe("c1");
    expect(getListingCategoryId({ categoryId: "c2" })).toBe("c2");
  });

  test("lists only the specifications the listing has", () => {
    const specs = getListingSpecifications({ quantityAvailable: "40", unit: "BAG", minimumOrderQty: null, location: " " });
    expect(specs).toEqual([{ label: "Available Stock", value: "40 BAG" }]);
    expect(getListingSpecifications(null)).toEqual([]);
  });

  test("picks up to four other similar listings", () => {
    const listings = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id }));
    expect(pickSimilarListings({ listings }, "b").map((item) => item.id)).toEqual(["a", "c", "d", "e"]);
    expect(pickSimilarListings({}, "b")).toEqual([]);
  });

  test("describes the product for search engines", () => {
    const jsonLd = toProductJsonLd({
      listing: { title: "Maize", pricePerUnit: "3", category: { name: "Grains" } },
      id: "m1",
      origin: "https://farmbridge.test",
    });
    expect(jsonLd).toMatchObject({
      name: "Maize",
      category: "Grains",
      url: "https://farmbridge.test/marketplace/m1",
      offers: { price: 3, priceCurrency: "GHS" },
    });
  });
});
