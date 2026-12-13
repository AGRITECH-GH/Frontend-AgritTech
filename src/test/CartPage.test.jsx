/**
 * Acceptance tests for the Cart page: what a shopper sees and can do.
 * useCart, auth and toasts are faked; Navbar and Footer are stubbed out.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/useAuth";
import Cart from "@/pages/Cart";

vi.mock("@/hooks/useCart", () => ({ useCart: vi.fn() }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/useToast", () => ({ useToast: () => ({ error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/components/marketplace/navbar/MarketplaceNavbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const MAIZE = {
    listingId: "l1",
    quantity: 2,
    listing: { id: "l1", title: "Maize", pricePerUnit: 50, seller: { id: "s1", fullName: "Kofi Boateng" } },
};
const RICE = { listingId: "l2", quantity: 1, listing: { id: "l2", title: "Rice", pricePerUnit: 80 } };

const fakeCart = (overrides = {}) => ({
    cart: { items: [MAIZE, RICE] },
    validationResult: null,
    loading: false,
    error: "",
    setItemQuantity: vi.fn().mockResolvedValue(),
    removeItem: vi.fn().mockResolvedValue(),
    validateCart: vi.fn().mockResolvedValue({ valid: true }),
    clearCart: vi.fn().mockResolvedValue(),
    ...overrides,
});

const renderCart = (cartState = fakeCart(), { isAuthenticated = true } = {}) => {
    useCart.mockReturnValue(cartState);
    useAuth.mockReturnValue({ isAuthenticated });
    render(
        <MemoryRouter initialEntries={["/cart"]}>
            <Routes>
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<p>Checkout page</p>} />
            </Routes>
        </MemoryRouter>,
    );
    return cartState;
};

const priceDetail = (label) =>
    within(screen.getByText("Price Details").parentElement).getByText(label).nextElementSibling.textContent;

describe("Cart page", () => {
    test("shows an empty state when the cart has no items", () => {
        renderCart(fakeCart({ cart: { items: [] } }));

        expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
    });

    test("lists each item with its line total and farmer, without made-up delivery or steps", () => {
        renderCart();

        expect(screen.getByText("From Kofi Boateng")).toBeInTheDocument();
        expect(screen.queryByText("Express delivery")).not.toBeInTheDocument();
        expect(screen.queryByText("2. Address")).not.toBeInTheDocument();

        expect(screen.getByText("Maize")).toBeInTheDocument();
        expect(screen.getByText("GH₵100.00")).toBeInTheDocument();
        expect(screen.getByText("Rice")).toBeInTheDocument();
        expect(screen.getByText("GH₵80.00")).toBeInTheDocument();
    });

    test("prices all items when every item is selected", () => {
        renderCart();

        expect(screen.getByText("2/2 items selected")).toBeInTheDocument();
        expect(priceDetail("Subtotal")).toBe("GH₵180.00");
        expect(screen.queryByText(/Tax/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Checkout orders every item/)).not.toBeInTheDocument();
    });

    test("warns that checkout orders unticked items too", async () => {
        renderCart();

        await userEvent.click(screen.getByLabelText("Select Rice"));

        expect(screen.getByText(/Checkout orders every item in your cart, ticked or not\. Remove the item you don't want/)).toBeInTheDocument();
    });

    test("unselecting an item removes it from the subtotal", async () => {
        renderCart();

        await userEvent.click(screen.getByLabelText("Select Rice"));

        expect(screen.getByText("1/2 items selected")).toBeInTheDocument();
        expect(priceDetail("Subtotal")).toBe("GH₵100.00");
    });

    test("the select-all box clears and restores the selection", async () => {
        renderCart();
        const selectAll = screen.getByRole("checkbox", { name: /items selected/ });

        await userEvent.click(selectAll);
        expect(priceDetail("Subtotal")).toBe("GH₵0.00");

        await userEvent.click(selectAll);
        expect(priceDetail("Subtotal")).toBe("GH₵180.00");
    });

    test("increasing quantity asks the cart for one more", async () => {
        const cart = renderCart();

        await userEvent.click(screen.getAllByLabelText("Increase quantity")[0]);

        expect(cart.setItemQuantity).toHaveBeenCalledWith("l1", 3);
    });

    test("decreasing a quantity of one removes the item", async () => {
        const cart = renderCart();

        await userEvent.click(screen.getAllByLabelText("Decrease quantity")[1]);

        expect(cart.removeItem).toHaveBeenCalledWith("l2");
    });

    test("clearing the cart asks for confirmation first", async () => {
        const cart = renderCart();

        await userEvent.click(screen.getByText("Clear Cart"));
        expect(cart.clearCart).not.toHaveBeenCalled();
        await userEvent.click(screen.getByText("Yes, Clear Cart"));

        expect(cart.clearCart).toHaveBeenCalled();
    });

    test("shows validation issues from the server", async () => {
        const cart = fakeCart({ validateCart: vi.fn().mockResolvedValue({ valid: false, issues: ["Rice is out of stock"] }) });
        renderCart(cart);

        await userEvent.click(screen.getByText("Validate Cart"));

        expect(screen.getByRole("alert")).toHaveTextContent("Rice is out of stock");
    });

    test("a validated cart shows the server total and goes to checkout", async () => {
        renderCart(fakeCart({ validationResult: { valid: true, total: 210 } }));

        expect(priceDetail("Total Amount")).toBe("GH₵210.00");
        await userEvent.click(screen.getByText("Place Order"));

        expect(screen.getByText("Checkout page")).toBeInTheDocument();
    });

    test("a guest is asked to log in before checkout", async () => {
        renderCart(fakeCart({ validationResult: { valid: true, total: 210 } }), { isAuthenticated: false });

        await userEvent.click(screen.getByText("Place Order"));

        expect(screen.getByRole("dialog")).toHaveTextContent("Continue to checkout");
    });
});
