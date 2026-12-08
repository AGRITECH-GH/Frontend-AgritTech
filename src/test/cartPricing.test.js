/**
 * Tests for cart item accessors and price calculations.
 */
import {
    getCartItemId,
    getCartItemPrice,
    getCartItemQuantity,
    calculateSubtotal,
    formatCartCurrency,
} from "@/lib/cartPricing";

describe("cart item accessors", () => {
    test("getCartItemId prefers listingId and trims it", () => {
        expect(getCartItemId({ listingId: " l1 ", listing: { id: "other" } })).toBe("l1");
    });

    test("getCartItemId falls back to the listing's id", () => {
        expect(getCartItemId({ listing: { _id: "mongo-1" } })).toBe("mongo-1");
    });

    test("getCartItemId is empty when the item has no id", () => {
        expect(getCartItemId({})).toBe("");
    });

    test("getCartItemPrice reads pricePerUnit before price", () => {
        expect(getCartItemPrice({ listing: { pricePerUnit: 12, price: 99 } })).toBe(12);
    });

    test("getCartItemPrice is zero for a non-numeric price", () => {
        expect(getCartItemPrice({ listing: { pricePerUnit: "n/a" } })).toBe(0);
    });

    test("getCartItemQuantity defaults a missing quantity to one", () => {
        expect(getCartItemQuantity({})).toBe(1);
    });
});

describe("cart totals", () => {
    test("calculateSubtotal sums price times quantity", () => {
        const anyItems = [
            { quantity: 2, listing: { pricePerUnit: 50 } },
            { quantity: 1, listing: { pricePerUnit: 80 } },
        ];

        expect(calculateSubtotal(anyItems)).toBe(180);
    });

    test("calculateSubtotal of no items is zero", () => {
        expect(calculateSubtotal([])).toBe(0);
    });

    test("formatCartCurrency groups thousands", () => {
        expect(formatCartCurrency(1250)).toBe("GH₵1,250.00");
        expect(formatCartCurrency(9.5)).toBe("GH₵9.50");
    });
});
