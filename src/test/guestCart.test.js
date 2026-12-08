/**
 * Tests for reading the guest cart from localStorage.
 */
import { getGuestCart, addGuestCartItem } from "@/lib/guestCart";

const STORAGE_KEY = "guestCartV1";

beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
});

describe("guest cart storage", () => {
    test("returns an empty cart when nothing is stored", () => {
        const result = getGuestCart();

        expect(result).toEqual({ items: [] });
    });

    test("returns an empty cart when the stored value is not valid JSON", () => {
        localStorage.setItem(STORAGE_KEY, "{not json");

        const result = getGuestCart();

        expect(result).toEqual({ items: [] });
    });

    test("a corrupted cart can still be added to", () => {
        localStorage.setItem(STORAGE_KEY, "{not json");

        addGuestCartItem("l1", 2);

        expect(getGuestCart().items).toEqual([{ listingId: "l1", quantity: 2, listing: null }]);
    });
});
