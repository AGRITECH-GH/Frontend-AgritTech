import {
  describeItemQuantity,
  getAllowedTransitions,
  getSellerShare,
  isPaymentVerified,
  listSellerNames,
} from "@/lib/orderList";

describe("getAllowedTransitions", () => {
  test.each([
    ["FARMER", "PENDING", ["CONFIRMED", "CANCELLED"]],
    ["FARMER", "CONFIRMED", ["DISPATCHED", "CANCELLED"]],
    ["FARMER", "DISPATCHED", ["DELIVERED"]],
    ["FARMER", "DELIVERED", []],
    ["FARMER", "CANCELLED", []],
    ["AGENT", "PENDING", ["CONFIRMED", "CANCELLED"]],
    ["BUYER", "PENDING", ["CANCELLED"]],
    ["BUYER", "CONFIRMED", []],
    ["GUEST", "PENDING", []],
  ])("%s on a %s order", (role, status, expected) => {
    expect(getAllowedTransitions(role, status)).toEqual(expected);
  });
});

describe("isPaymentVerified", () => {
  test("accepts a fresh success and a payment checked before", () => {
    expect(isPaymentVerified({ status: "SUCCESS" })).toBe(true);
    expect(isPaymentVerified({ message: "Payment already verified", payment: { status: "SUCCESS" } })).toBe(true);
    expect(isPaymentVerified({ message: "Payment failed", status: "failed" })).toBe(false);
    expect(isPaymentVerified(undefined)).toBe(false);
  });
});

describe("item and seller wording", () => {
  test("adds units to quantities when there are any", () => {
    expect(describeItemQuantity({ quantity: 5, unit: "KG", unitPrice: 12.5 })).toBe("5 kg × GH₵12.50 / kg");
    expect(describeItemQuantity({ quantity: 2, unit: "", unitPrice: 3 })).toBe("2 × GH₵3.00");
    expect(describeItemQuantity({ quantity: 2, unit: "BAG", unitPrice: 50 })).toBe("2 bags × GH₵50.00 / bag");
  });

  test("names each seller once", () => {
    const order = { items: [{ sellerName: "Kofi" }, { sellerName: "Esi" }, { sellerName: "Kofi" }] };
    expect(listSellerNames(order)).toBe("Kofi, Esi");
    expect(listSellerNames({ items: [], sellerName: "Ama" })).toBe("Ama");
  });
});

describe("getSellerShare", () => {
  const order = {
    total: 92.5,
    items: [
      { sellerId: "f1", totalPrice: 62.5 },
      { sellerId: "f2", totalPrice: 30 },
    ],
  };

  test("keeps only the seller's own items and subtotal", () => {
    expect(getSellerShare(order, "f1")).toEqual({ items: [order.items[0]], subtotal: 62.5, hasOtherSellers: true });
  });

  test("shows the whole order when the items don't say who sells them", () => {
    const anonymous = { total: 10, items: [{ sellerId: "", totalPrice: 10 }] };
    expect(getSellerShare(anonymous, "f1")).toEqual({ items: anonymous.items, subtotal: 10, hasOtherSellers: false });
  });
});
