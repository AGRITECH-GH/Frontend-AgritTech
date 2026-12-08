import {
  buildBarterRequest,
  describeListingStock,
  readBarterId,
  searchListingsByTitle,
  splitBarterListings,
  validateBarterOffer,
} from "@/lib/barterOffer";

test("splits the farmer's own listings from everyone else's", () => {
  const mine = { id: "o1", seller: { id: "f2" } };
  const listedAsMineButNot = { id: "x1", owner: { id: "f9" } };
  const theirs = { id: "l1", ownerId: "f1" };
  const { own, targets } = splitBarterListings([mine, theirs, { _id: "o2", owner: "f2" }], [mine, listedAsMineButNot], "f2");
  expect(own).toEqual([mine]);
  expect(targets).toEqual([theirs]);
});

test("describes stock, defaulting the unit", () => {
  expect(describeListingStock({ quantityAvailable: 20, unit: "crate" })).toBe("20 crate");
  expect(describeListingStock({ quantity: 8 })).toBe("8 KG");
  expect(describeListingStock({})).toBe("0 KG");
});

test("searches by title, ignoring case and spaces", () => {
  const list = [{ title: "Fresh Tomatoes" }, { name: "White Yam" }];
  expect(searchListingsByTitle(list, "  YAM ")).toEqual([{ name: "White Yam" }]);
});

test("checks the offer", () => {
  expect(validateBarterOffer({ targetListingId: "", offeredListingId: "", offeredQuantity: "" })).toEqual({
    targetListingId: "Please select a listing to barter for.",
    offeredListingId: "Please select one of your listings.",
    offeredQuantity: "Quantity is required.",
  });
  expect(validateBarterOffer({ targetListingId: "l", offeredListingId: "o", offeredQuantity: "-1" })).toEqual({
    offeredQuantity: "Quantity must be greater than 0.",
  });
});

test("builds the request and reads the new id", () => {
  expect(buildBarterRequest({ targetListingId: "l", offeredListingId: "o", offeredQuantity: "2", message: " " })).toEqual({
    targetListingId: "l",
    offeredListingId: "o",
    offeredQuantity: 2,
  });
  expect(readBarterId({ data: { barterRequest: { id: "b" } } })).toBe("b");
  expect(readBarterId({})).toBeNull();
});
