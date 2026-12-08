/**
 * Tests for the checkout helpers: validation, wording and the order request.
 */
import {
    buildOrderRequest,
    describeCheckoutQuantity,
    describePaymentStartError,
    describePlaceOrderError,
    validateCheckoutDetails,
} from "@/lib/checkout";

vi.mock("@/lib", () => ({ paymentsService: { initializePayment: vi.fn() } }));

const apiError = (message, status, data) => Object.assign(new Error(message), { status, data });

describe("validateCheckoutDetails", () => {
    test("needs an address and keeps both fields within the server's limits", () => {
        expect(validateCheckoutDetails({ deliveryAddress: "  ", notes: "" })).toEqual({
            deliveryAddress: "Enter the address the order should go to.",
        });
        expect(validateCheckoutDetails({ deliveryAddress: "a".repeat(301), notes: "b".repeat(501) })).toEqual({
            deliveryAddress: "Keep the address to 300 characters.",
            notes: "Keep the notes to 500 characters.",
        });
        expect(validateCheckoutDetails({ deliveryAddress: "Accra", notes: "" })).toEqual({});
    });
});

describe("buildOrderRequest", () => {
    test("trims the fields and leaves out empty notes", () => {
        expect(buildOrderRequest({ paymentMethod: "PAY_ONLINE", deliveryAddress: " Accra ", notes: " " })).toEqual({
            paymentMethod: "PAY_ONLINE",
            deliveryAddress: "Accra",
        });
    });
});

describe("describeCheckoutQuantity", () => {
    test("names the unit, plural where it reads naturally", () => {
        expect(describeCheckoutQuantity(2, 50, "BAG")).toBe("2 bags × GH₵50.00 / bag");
        expect(describeCheckoutQuantity(1, 50, "CRATE")).toBe("1 crate × GH₵50.00 / crate");
        expect(describeCheckoutQuantity(3, 12.5, "KG")).toBe("3 kg × GH₵12.50 / kg");
        expect(describeCheckoutQuantity(2, 1200, "")).toBe("2 × GH₵1,200.00");
    });
});

describe("describePlaceOrderError", () => {
    test("lists the cart's problems", () => {
        const error = describePlaceOrderError(
            apiError("Some items in your cart have issues", 400, {
                issues: [{ title: "Maize", issue: "No longer available" }, "Rice is out of stock"],
            }),
        );
        expect(error.issues).toEqual(["Maize: No longer available", "Rice is out of stock"]);
        expect(error.backToCart).toBe(true);
    });

    test("explains a lost connection, an unverified email, too many tries and an empty cart", () => {
        expect(describePlaceOrderError(new TypeError("Failed to fetch")).message).toMatch(/couldn't reach FarmBridge/);
        expect(describePlaceOrderError(apiError("Please verify", 403, { isVerified: false })).message).toBe(
            "Verify your email address before placing an order.",
        );
        expect(describePlaceOrderError(apiError("Too many", 429)).message).toMatch(/Wait a few minutes/);
        expect(describePlaceOrderError(apiError("Your cart is empty", 400)).message).toMatch(/you'll find it in your orders/);
    });

    test("passes on other refusals, but not a server fault's wording", () => {
        expect(describePlaceOrderError(apiError("notes must be at most 500 characters", 400)).message).toBe(
            "notes must be at most 500 characters",
        );
        expect(describePlaceOrderError(apiError("Internal server error", 500)).message).toBe(
            "We couldn't place your order. Please try again.",
        );
    });
});

describe("describePaymentStartError", () => {
    test("passes on a refusal and hides the rest", () => {
        expect(describePaymentStartError(apiError("This order has already been paid", 400))).toBe(
            "This order has already been paid",
        );
        expect(describePaymentStartError(new TypeError("Failed to fetch"))).toMatch(/couldn't reach FarmBridge/);
        expect(describePaymentStartError(apiError("Bad gateway", 502))).toBe("We couldn't start the payment. Please try again.");
    });
});
