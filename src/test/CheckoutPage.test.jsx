/**
 * Acceptance tests for the Checkout page: what a buyer sees and what placing
 * an order does. useCart, auth and the orders and payments services are
 * faked; Navbar and Footer are stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/useAuth";
import { ordersService, paymentsService } from "@/lib";
import Checkout from "@/pages/Checkout";

vi.mock("@/hooks/useCart", () => ({ useCart: vi.fn() }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib", async () => ({
    ...(await vi.importActual("@/lib/listingImages")),
    ordersService: { placeOrder: vi.fn(), getMyOrders: vi.fn() },
    paymentsService: { initializePayment: vi.fn() },
}));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const MAIZE = {
    listingId: "l1",
    quantity: 2,
    listing: { id: "l1", title: "Maize", pricePerUnit: 50, images: [{ imageUrl: "https://img.test/maize.jpg", isPrimary: true }] },
};
const RICE = { listingId: "l2", quantity: 1, listing: { id: "l2", title: "Rice", pricePerUnit: 80 } };

const VERIFIED = { id: "u1", role: "BUYER", isVerified: true };

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
};

const renderCheckout = ({ items = [MAIZE, RICE], user = VERIFIED, cart = {} } = {}) => {
    useCart.mockReturnValue({ cart: { items }, loading: false, error: "", fetchCart: vi.fn(), ...cart });
    useAuth.mockReturnValue({ user, isAuthenticated: true });
    render(
        <MemoryRouter initialEntries={["/checkout"]}>
            <Routes>
                <Route path="/checkout" element={<Checkout />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const summary = () => screen.getByText("Price Details").parentElement;
const priceDetail = (label) => within(summary()).getByText(label).nextElementSibling.textContent;

const fillAddress = (user, address = "12 Nkrumah Ave, Accra") =>
    user.type(screen.getByLabelText(/Full address/), address);

const placeOrderButton = () => screen.getByRole("button", { name: /place order/i });

let assign;

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    ordersService.placeOrder.mockResolvedValue({ order: { id: "o1" } });
    paymentsService.initializePayment.mockResolvedValue({ paymentUrl: "https://pay.test/abc", reference: "ref-1" });
    assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Checkout page", () => {
    test("names the page", () => {
        renderCheckout();
        expect(screen.getByRole("heading", { level: 1, name: "Checkout" })).toBeInTheDocument();
    });

    test("lists the cart's items with their line totals", () => {
        renderCheckout();
        expect(screen.getByText("Maize")).toBeInTheDocument();
        expect(screen.getByText("GH₵100.00")).toBeInTheDocument();
        expect(screen.getByText("Rice")).toBeInTheDocument();
        expect(screen.getByRole("img")).toHaveAttribute("src", "https://img.test/maize.jpg");
    });

    test("shows the total", () => {
        renderCheckout();
        expect(priceDetail("Subtotal")).toBe("GH₵180.00");
    });

    test("can't place an order from an empty cart", () => {
        renderCheckout({ items: [] });
        expect(placeOrderButton()).toBeDisabled();
    });

    test("needs a delivery address", async () => {
        const user = renderCheckout();
        await user.click(placeOrderButton());
        expect(ordersService.placeOrder).not.toHaveBeenCalled();
    });

    test("places a cash-on-delivery order and opens it", async () => {
        const user = renderCheckout();
        await fillAddress(user);
        await user.type(screen.getByLabelText(/Notes/), "Call first");
        await user.click(placeOrderButton());
        await waitFor(() =>
            expect(ordersService.placeOrder).toHaveBeenCalledWith({
                paymentMethod: "CASH_ON_DELIVERY",
                deliveryAddress: "12 Nkrumah Ave, Accra",
                notes: "Call first",
            }),
        );
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/orders/o1"));
        expect(paymentsService.initializePayment).not.toHaveBeenCalled();
    });

    test("leaves out empty notes", async () => {
        const user = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        await waitFor(() => expect(ordersService.placeOrder).toHaveBeenCalled());
        expect(ordersService.placeOrder.mock.calls[0][0]).not.toHaveProperty("notes");
    });

    test("sends an online payment to the payment page", async () => {
        const user = renderCheckout();
        await fillAddress(user);
        await user.click(screen.getByRole("button", { name: /Pay Online/ }));
        await user.click(placeOrderButton());
        await waitFor(() => expect(assign).toHaveBeenCalledWith("https://pay.test/abc"));
        expect(ordersService.placeOrder).toHaveBeenCalledWith(expect.objectContaining({ paymentMethod: "PAY_ONLINE" }));
        expect(paymentsService.initializePayment).toHaveBeenCalledWith({ orderId: "o1" });
        expect(sessionStorage.getItem("pendingPaymentOrderId")).toBe("o1");
        expect(sessionStorage.getItem("pendingPaymentReference")).toBe("ref-1");
    });

    test("asks for a verified email before paying online", async () => {
        const user = renderCheckout({ user: { id: "u1", role: "BUYER", isVerified: false } });
        await fillAddress(user);
        await user.click(screen.getByRole("button", { name: /Pay Online/ }));
        await user.click(placeOrderButton());
        expect(ordersService.placeOrder).not.toHaveBeenCalled();
    });

    test("shows an error when the order fails", async () => {
        ordersService.placeOrder.mockRejectedValue(Object.assign(new Error("Your cart is empty"), { status: 400 }));
        const user = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        expect(await screen.findByRole("alert")).toBeInTheDocument();
    });

    test("links back to the cart", () => {
        renderCheckout();
        expect(screen.getByRole("link", { name: /Back to Cart/ })).toHaveAttribute("href", "/cart");
    });
});
