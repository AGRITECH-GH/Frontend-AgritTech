/**
 * Acceptance tests for the Checkout page: what a buyer sees and what placing
 * an order does. useCart, auth and the orders, payments and auth services
 * are faked; Navbar and Footer are stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/useAuth";
import { authService, ordersService, paymentsService } from "@/lib";
import Checkout from "@/pages/Checkout";

vi.mock("@/hooks/useCart", () => ({ useCart: vi.fn() }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib", async () => ({
    ...(await vi.importActual("@/lib/listingImages")),
    ordersService: { placeOrder: vi.fn(), getMyOrders: vi.fn() },
    paymentsService: { initializePayment: vi.fn() },
    authService: { resendVerificationEmail: vi.fn() },
}));
vi.mock("@/components/marketplace/navbar/MarketplaceNavbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const MAIZE = {
    listingId: "l1",
    quantity: 2,
    listing: {
        id: "l1",
        title: "Maize",
        pricePerUnit: 50,
        unit: "BAG",
        seller: { id: "s1", fullName: "Kofi Boateng" },
        images: [{ imageUrl: "https://img.test/maize.jpg", isPrimary: true }],
    },
};
const RICE = { listingId: "l2", quantity: 1, listing: { id: "l2", title: "Rice", pricePerUnit: 1200, unit: "KG" } };

const VERIFIED = { id: "u1", role: "BUYER", email: "ama@example.test", isVerified: true };
const UNVERIFIED = { ...VERIFIED, isVerified: false };

const LocationProbe = () => {
    const location = useLocation();
    return (
        <>
            <p data-testid="location">{location.pathname}</p>
            <p data-testid="notice">{location.state?.paymentNotice?.message}</p>
        </>
    );
};

const renderCheckout = ({ items = [MAIZE, RICE], user = VERIFIED, cart } = {}) => {
    const fetchCart = vi.fn();
    useCart.mockReturnValue({ cart: { items }, loading: false, error: "", fetchCart, ...cart });
    useAuth.mockReturnValue({ user, isAuthenticated: true });
    render(
        <MemoryRouter initialEntries={["/checkout"]}>
            <Routes>
                <Route path="/checkout" element={<Checkout />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    return { user: userEvent.setup(), fetchCart };
};

const address = () => screen.getByRole("textbox", { name: "Delivery address" });
const notes = () => screen.getByRole("textbox", { name: "Notes for the farmer (optional)" });
const placeOrderButton = () => screen.getByRole("button", { name: /^place order/i });
const fillAddress = (user, text = "12 Nkrumah Ave, Accra") => user.type(address(), text);

let assign;

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    ordersService.placeOrder.mockResolvedValue({ order: { id: "o1" } });
    paymentsService.initializePayment.mockResolvedValue({ paymentUrl: "https://pay.test/abc", reference: "ref-1" });
    authService.resendVerificationEmail.mockResolvedValue({});
    assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Checkout page", () => {
    test("names the page without made-up steps", () => {
        renderCheckout();
        expect(screen.getByRole("heading", { level: 1, name: "Checkout" })).toBeInTheDocument();
        expect(screen.queryByText("2. Address")).not.toBeInTheDocument();
    });

    test("lists each item with its amount, unit, farmer and line total", () => {
        renderCheckout();
        const items = within(screen.getByRole("region", { name: "Your order (2 items)" }));
        expect(items.getByText("Maize")).toBeInTheDocument();
        expect(items.getByText("2 bags × GH₵50.00 / bag")).toBeInTheDocument();
        expect(items.getByText("From Kofi Boateng")).toBeInTheDocument();
        expect(items.getByText("GH₵100.00")).toBeInTheDocument();
        expect(items.getByText("1 kg × GH₵1,200.00 / kg")).toBeInTheDocument();
        expect(screen.getByRole("region", { name: "Your order (2 items)" }).querySelector("img")).toHaveAttribute("alt", "");
    });

    test("totals what the server charges: no tax, and says delivery is arranged with the farmer", () => {
        renderCheckout();
        const total = within(screen.getByRole("region", { name: "Total" }));
        expect(total.getByText("GH₵1,300.00")).toBeInTheDocument();
        expect(screen.queryByText(/Tax/)).not.toBeInTheDocument();
        expect(screen.queryByText("Free")).not.toBeInTheDocument();
        expect(total.getByText(/Delivery is arranged with the farmer/)).toBeInTheDocument();
    });

    test("shows a loading state while the cart loads, not an empty cart", () => {
        renderCheckout({ cart: { cart: null, loading: true } });
        expect(screen.getByRole("status", { name: "Loading your cart" })).toBeInTheDocument();
        expect(screen.queryByText(/cart is empty/i)).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /place order/i })).not.toBeInTheDocument();
    });

    test("says when the cart can't be loaded and can try again", async () => {
        const { user, fetchCart } = renderCheckout({ cart: { cart: null, error: "Failed to fetch" } });
        expect(screen.getByRole("alert")).toHaveTextContent("We couldn't load your cart.");
        expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(fetchCart).toHaveBeenCalled();
    });

    test("sends an empty cart back to the marketplace instead of showing the form", () => {
        renderCheckout({ items: [] });
        expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Browse the marketplace" })).toHaveAttribute("href", "/marketplace");
        expect(screen.getByRole("link", { name: "See your orders" })).toHaveAttribute("href", "/orders");
        expect(screen.queryByRole("button", { name: /place order/i })).not.toBeInTheDocument();
    });

    test("explains a missing address beside the field and moves to it", async () => {
        const { user } = renderCheckout();
        await user.click(placeOrderButton());
        expect(address()).toHaveFocus();
        expect(address()).toHaveAttribute("aria-invalid", "true");
        expect(address()).toHaveAccessibleDescription(expect.stringContaining("Enter the address the order should go to."));
        expect(ordersService.placeOrder).not.toHaveBeenCalled();

        await user.type(address(), "1");
        expect(address()).toHaveAttribute("aria-invalid", "false");
    });

    test("keeps the address and notes within the server's limits, counting near the end", async () => {
        const { user } = renderCheckout();
        expect(address()).toHaveAttribute("maxLength", "300");
        expect(notes()).toHaveAttribute("maxLength", "500");
        expect(address()).toHaveAttribute("autocomplete", "street-address");
        await user.click(address());
        await user.paste("a".repeat(250));
        expect(screen.getByText("250 / 300")).toBeInTheDocument();
    });

    test("offers the payment methods as a radio group, with cash on delivery chosen", async () => {
        const { user } = renderCheckout();
        const group = screen.getByRole("group", { name: "Payment method" });
        const cash = within(group).getByRole("radio", { name: "Cash on delivery" });
        const online = within(group).getByRole("radio", { name: "Pay online" });
        expect(cash).toBeChecked();
        expect(online).toHaveAccessibleDescription("Pay now with Paystack.");
        await user.click(online);
        expect(online).toBeChecked();
        expect(screen.getByRole("button", { name: "Place order and pay GH₵1,300.00" })).toBeInTheDocument();
    });

    test("places a cash-on-delivery order and opens it with a message", async () => {
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.type(notes(), "Call first");
        await user.click(placeOrderButton());
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/orders/o1"));
        expect(ordersService.placeOrder).toHaveBeenCalledWith({
            paymentMethod: "CASH_ON_DELIVERY",
            deliveryAddress: "12 Nkrumah Ave, Accra",
            notes: "Call first",
        });
        expect(screen.getByTestId("notice")).toHaveTextContent("Your order was placed.");
        expect(paymentsService.initializePayment).not.toHaveBeenCalled();
    });

    test("leaves out empty notes", async () => {
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        await waitFor(() => expect(ordersService.placeOrder).toHaveBeenCalled());
        expect(ordersService.placeOrder.mock.calls[0][0]).not.toHaveProperty("notes");
    });

    test("says it is placing the order and doesn't send it twice", async () => {
        ordersService.placeOrder.mockReturnValue(new Promise(() => {}));
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        const busy = screen.getByRole("button", { name: "Placing order…" });
        expect(busy).toBeDisabled();
        await user.click(busy);
        expect(ordersService.placeOrder).toHaveBeenCalledTimes(1);
    });

    test("sends an online payment to Paystack", async () => {
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(screen.getByRole("radio", { name: "Pay online" }));
        await user.click(placeOrderButton());
        await waitFor(() => expect(assign).toHaveBeenCalledWith("https://pay.test/abc"));
        expect(ordersService.placeOrder).toHaveBeenCalledWith(expect.objectContaining({ paymentMethod: "PAY_ONLINE" }));
        expect(paymentsService.initializePayment).toHaveBeenCalledWith({ orderId: "o1" });
        expect(sessionStorage.getItem("pendingPaymentOrderId")).toBe("o1");
        expect(sessionStorage.getItem("pendingPaymentReference")).toBe("ref-1");
        expect(screen.getByRole("button", { name: "Opening payment…" })).toBeDisabled();
    });

    test("opens the placed order when the payment can't start, so it can be paid later", async () => {
        paymentsService.initializePayment.mockRejectedValue(Object.assign(new Error("Paystack down"), { status: 502 }));
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(screen.getByRole("radio", { name: "Pay online" }));
        await user.click(placeOrderButton());
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/orders/o1"));
        expect(screen.getByTestId("notice")).toHaveTextContent(
            "Your order was placed, but the payment couldn't start. Use Pay now on the order to try again.",
        );
        expect(sessionStorage.getItem("pendingPaymentOrderId")).toBeNull();
    });

    test("asks an unverified buyer to verify first, for any payment method", async () => {
        const { user } = renderCheckout({ user: UNVERIFIED });
        expect(screen.getByRole("region", { name: "Verify your email to place an order" })).toBeInTheDocument();
        expect(placeOrderButton()).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "Send the link again" }));
        expect(authService.resendVerificationEmail).toHaveBeenCalledWith("ama@example.test");
        expect(await screen.findByText(/Verification link sent/)).toBeInTheDocument();
    });

    test("lists what is wrong with the cart when the server refuses it", async () => {
        ordersService.placeOrder.mockRejectedValue(
            Object.assign(new Error("Some items in your cart have issues"), {
                status: 400,
                data: { issues: [{ title: "Maize", issue: "Only 1 BAG available" }] },
            }),
        );
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("Some items in your cart have changed.");
        expect(within(alert).getByRole("listitem")).toHaveTextContent("Maize: Only 1 BAG available");
        expect(within(alert).getByRole("link", { name: "Update your cart" })).toHaveAttribute("href", "/cart");

        await user.click(screen.getByRole("button", { name: "Dismiss message" }));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("says when FarmBridge can't be reached, without the browser's wording", async () => {
        ordersService.placeOrder.mockRejectedValue(new TypeError("Failed to fetch"));
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "We couldn't reach FarmBridge. Check your connection and try again.",
        );
        expect(placeOrderButton()).toBeEnabled();
    });

    test("doesn't show a server fault's own wording", async () => {
        ordersService.placeOrder.mockRejectedValue(Object.assign(new Error("Internal server error"), { status: 500 }));
        const { user } = renderCheckout();
        await fillAddress(user);
        await user.click(placeOrderButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't place your order. Please try again.");
    });

    test("links back to the cart", () => {
        renderCheckout();
        expect(screen.getByRole("link", { name: /Back to cart/ })).toHaveAttribute("href", "/cart");
    });
});
