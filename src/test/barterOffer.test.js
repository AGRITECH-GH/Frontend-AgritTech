import {
  buildBarterRequest,
  describeCreateBarterError,
  describeListingDetails,
  pickOfferableListings,
  pickTargetListings,
  validateBarterOffer,
} from "@/lib/barterOffer";
import { describeAmount } from "@/lib/marketplaceListings";

test("offers only the farmer's own active listings", () => {
  const mine = { id: "o1", seller: { id: "f2" } };
  const minePaused = { id: "o2", sellerId: "f2", status: "PAUSED" };
  const theirs = { id: "l1", ownerId: "f1" };
  expect(pickOfferableListings([mine, minePaused, theirs], "f2")).toEqual([mine]);
  expect(pickTargetListings([mine, theirs], "f2")).toEqual([theirs]);
});

test("describes amounts with readable, plural units", () => {
  expect(describeAmount(20, "CRATE")).toBe("20 crates");
  expect(describeAmount(1, "bag")).toBe("1 bag");
  expect(describeAmount(5, "KG")).toBe("5 kg");
  expect(describeAmount(8, undefined)).toBe("8");
  expect(describeAmount(6, "BUNCH")).toBe("6 bunches");
  expect(describeAmount(2, "box")).toBe("2 boxes");
  expect(describeListingDetails({ location: "Kumasi", quantityAvailable: 3, unit: "BAG" })).toBe("Kumasi · 3 bags available");
  expect(describeListingDetails({ quantity: 8 })).toBe("8 available");
});

test("checks the offer against what the farmer has", () => {
  const maize = { title: "Maize", quantityAvailable: 50, unit: "KG" };
  const offer = { targetListingId: "l", offeredListingId: "o", offeredQuantity: "", requestedQuantity: "2", message: "" };
  expect(validateBarterOffer({ ...offer, offeredListingId: "" })).toEqual({
    offeredListingId: "Choose one of your listings to offer.",
    offeredQuantity: "Enter how much you're offering.",
  });
  const tomatoes = { quantityAvailable: 20, unit: "CRATE" };
  expect(validateBarterOffer({ ...offer, offeredQuantity: "1", requestedQuantity: "" }, maize, tomatoes)).toEqual({
    requestedQuantity: "Enter how much you want.",
  });
  expect(validateBarterOffer({ ...offer, offeredQuantity: "1", requestedQuantity: "21" }, maize, tomatoes)).toEqual({
    requestedQuantity: "That's more than they have. You can ask for up to 20 crates.",
  });
  expect(validateBarterOffer({ ...offer, offeredQuantity: "-1" }, maize)).toEqual({ offeredQuantity: "Enter a number greater than 0." });
  expect(validateBarterOffer({ ...offer, offeredQuantity: "51" }, maize)).toEqual({ offeredQuantity: "That's more than you have. You can offer up to 50 kg." });
  expect(validateBarterOffer({ ...offer, offeredQuantity: " 50 " }, maize)).toEqual({});
  expect(validateBarterOffer({ ...offer, offeredQuantity: "1", message: "x".repeat(1001) }, maize)).toEqual({
    message: "Keep the message to 1000 characters.",
  });
});

test("builds the request", () => {
  expect(buildBarterRequest({ targetListingId: "l", offeredListingId: "o", offeredQuantity: " 2 ", requestedQuantity: "3", message: " " })).toEqual({
    targetListingId: "l",
    offeredListingId: "o",
    offeredQuantity: 2,
    requestedQuantity: 3,
  });
});

test("explains send failures in plain words", () => {
  expect(describeCreateBarterError({ status: 400, message: "You cannot barter with your own listing" })).toBe(
    "You can't barter for your own listing.",
  );
  expect(describeCreateBarterError({ status: 403, message: "You can only offer your own listings" })).toBe(
    "You can only offer your own listings.",
  );
  expect(describeCreateBarterError({ status: 409 })).toBe("You already have an open offer for this listing.");
  expect(describeCreateBarterError({ status: 429 })).toMatch(/Too many tries/);
});
