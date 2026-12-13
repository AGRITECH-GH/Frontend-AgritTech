/**
 * Tests for inventory product mapping, status rules and edit payloads.
 */
import {
    deriveStockStatus,
    toInventoryProduct,
    applyProductUpdate,
    toEditableProduct,
    toListingUpdate,
    getStockPercent,
    formatCompactCedis,
} from "@/lib/inventoryProducts";

describe("deriveStockStatus", () => {
    test("no stock is out of stock", () => {
        expect(deriveStockStatus(0, 100)).toBe("outofstock");
    });

    test("stock just under a fifth of the listed quantity is low", () => {
        expect(deriveStockStatus(19.9, 100)).toBe("low");
    });

    test("stock at exactly a fifth is active", () => {
        expect(deriveStockStatus(20, 100)).toBe("active");
    });

    test("without a listed quantity, any stock is active", () => {
        expect(deriveStockStatus(5, 0)).toBe("active");
    });
});

describe("toInventoryProduct", () => {
    const anyListing = {
        id: "abcdef123456",
        title: "Maize",
        category: { name: "Grains" },
        quantity: "100",
        quantityAvailable: "80",
        pricePerUnit: "12.5",
        status: "ACTIVE",
    };

    test("maps an API listing to a table row", () => {
        const result = toInventoryProduct(anyListing);

        expect(result).toMatchObject({
            id: "abcdef123456",
            name: "Maize",
            sku: "abcdef12",
            category: "Grains",
            stockLevel: 80,
            maxStock: 100,
            price: 12.5,
            unit: "KG",
            status: "active",
        });
    });

    test.each(["PAUSED", "DRAFT"])("a %s listing shows as a draft whatever its stock", (status) => {
        expect(toInventoryProduct({ ...anyListing, status }).status).toBe("draft");
    });
});

describe("applyProductUpdate", () => {
    const product = { id: "p1", name: "Maize", price: 10, stockLevel: 80, maxStock: 100, unit: "KG", status: "active" };

    test("applies zero stock and recomputes the status", () => {
        const result = applyProductUpdate(product, { quantityAvailable: 0, status: "ACTIVE" });

        expect(result.stockLevel).toBe(0);
        expect(result.status).toBe("outofstock");
    });

    test("a draft stays a draft when no status is sent", () => {
        const result = applyProductUpdate({ ...product, status: "draft" }, { title: "White Maize" });

        expect(result.status).toBe("draft");
    });
});

describe("edit payloads", () => {
    test("toEditableProduct maps a paused listing to draft", () => {
        expect(toEditableProduct({ status: "PAUSED" }).status).toBe("draft");
    });

    test("toEditableProduct keeps a draft row a draft when there is no listing", () => {
        expect(toEditableProduct(null, { id: "p1", status: "draft" }).status).toBe("draft");
    });

    test("toEditableProduct falls back to the table row's values", () => {
        const result = toEditableProduct(null, { id: "p1", name: "Maize", price: 12, stockLevel: 8 });

        expect(result).toMatchObject({ id: "p1", title: "Maize", pricePerUnit: 12, quantityAvailable: 8 });
    });

    test("toListingUpdate sends draft as PAUSED", () => {
        expect(toListingUpdate({ title: "Maize", status: "draft" })).toEqual({ title: "Maize", status: "PAUSED" });
    });

    test("toListingUpdate leaves a missing status out", () => {
        expect(toListingUpdate({ title: "Maize" })).toEqual({ title: "Maize" });
    });
});

describe("getStockPercent", () => {
    test("is the share of the listed quantity in stock", () => {
        expect(getStockPercent({ stockLevel: 25, maxStock: 200 })).toBe(12.5);
    });

    test("treats a missing listed quantity as one", () => {
        expect(getStockPercent({ stockLevel: 0, maxStock: 0 })).toBe(0);
    });
});

describe("formatCompactCedis", () => {
    test.each([
        [450, "₵450.00"],
        ["999.5", "₵999.50"],
        [1000, "₵1.0k"],
        ["12500.00", "₵12.5k"],
        [undefined, "₵0.00"],
    ])("formats %s as %s", (value, expected) => {
        expect(formatCompactCedis(value)).toBe(expected);
    });
});
