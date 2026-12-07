import {
    EMPTY_PRODUCT_FORM,
    validateProductForm,
    toNewListingPayload,
    describeCreateListingError,
} from "@/lib/newListing";

const form = (overrides) => ({
    ...EMPTY_PRODUCT_FORM,
    productName: "Maize",
    category: "cat-1",
    pricePerUnit: "10",
    quantity: "50",
    storageLocation: "Barn",
    ...overrides,
});

describe("validateProductForm", () => {
    test("a complete form has no errors", () => {
        expect(validateProductForm(form())).toEqual({});
    });

    test("a name of only spaces is missing", () => {
        expect(validateProductForm(form({ productName: "   " }))).toEqual({
            productName: "Product name is required",
        });
    });

    test.each([["0"], ["-3"], [""]])("price %j is rejected", (price) => {
        expect(validateProductForm(form({ pricePerUnit: price })).pricePerUnit).toBe(
            "Price must be greater than 0",
        );
    });

    test("a draft skips price, quantity, unit and location", () => {
        const draft = form({ pricePerUnit: "", quantity: "", unit: "", storageLocation: "" });

        expect(validateProductForm(draft, { isDraft: true })).toEqual({});
        expect(Object.keys(validateProductForm(draft))).toEqual([
            "pricePerUnit",
            "quantity",
            "unit",
            "storageLocation",
        ]);
    });
});

describe("toNewListingPayload", () => {
    test("parses numbers and trims text", () => {
        const payload = toNewListingPayload(form({ productName: " Maize ", storageLocation: " Barn ", minimumOrderQty: "2.5" }));

        expect(payload).toMatchObject({
            title: "Maize",
            pricePerUnit: 10,
            quantity: 50,
            quantityAvailable: 50,
            location: "Barn",
            minimumOrderQty: 2.5,
            listingType: "SELL",
        });
    });

    test("trims the description", () => {
        expect(toNewListingPayload(form({ description: "  Grade A  " })).description).toBe("Grade A");
    });

    test("leaves out empty optional values", () => {
        const payload = toNewListingPayload(form({ pricePerUnit: "", harvestDate: "", description: "   " }));

        expect(payload.description).toBeUndefined();
        expect(payload.pricePerUnit).toBeUndefined();
        expect(payload.harvestDate).toBeUndefined();
        expect(payload.minimumOrderQty).toBeUndefined();
    });

    test("falls back to KG for an unknown unit", () => {
        expect(toNewListingPayload(form({ unit: "TONNE" })).unit).toBe("KG");
    });
});

describe("describeCreateListingError", () => {
    test("explains a 403", () => {
        expect(describeCreateListingError({ status: 403, message: "Forbidden" })).toMatch(/FARMER account/);
    });

    test("uses the error's message, or a generic one", () => {
        expect(describeCreateListingError(new Error("Category not found"))).toBe("Category not found");
        expect(describeCreateListingError(new Error(""))).toBe("Failed to create listing. Please try again.");
    });
});
