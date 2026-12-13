/**
 * Acceptance tests for the Orders page with the real useOrders hook. The
 * orders and payments services and auth are faked; the navbars and footer
 * are stubbed out. The fake orders service filters and pages like the
 * backend does.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { ordersService, paymentsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import Orders from "@/pages/Orders";

vi.mock("@/lib", () => ({
    ordersService: {
        getMyOrders: vi.fn(),
        getOrderById: vi.fn(),
        updateOrderStatus: vi.fn(),
    },
    paymentsService: {
        verifyPayment: vi.fn(),
        getPaymentStatus: vi.fn(),
        initializePayment: vi.fn(),
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/marketplace/navbar/MarketplaceNavbar", () => ({ default: () => null }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const apiError = (message, status) => Object.assign(new Error(message), { status });

const item = (id, title, sellerId, sellerName, overrides = {}) => ({
    id,
    quantityOrdered: "5",
    unitPriceAtOrder: "12.50",
    totalPrice: "62.50",
    listing: { id: `l-${id}`, title, unit: "KG", images: [], seller: { id: sellerId, fullName: sellerName } },
    ...overrides,
});

// Shaped like the backend's reply: Prisma decimals arrive as strings.
const order = (id, overrides = {}) => ({
    id,
    totalPrice: "62.50",
    paymentMethod: "CASH_ON_DELIVERY",
    status: "PENDING",
    deliveryAddress: "12 Palm St, Accra",
    notes: "",
    createdAt: "2026-11-02T10:30:00.000Z",
    buyer: { id: "b1", fullName: "Ama Buyer", email: "ama@example.test" },
    items: [item(`${id}-i1`, "Fresh Tomatoes", "f1", "Kofi Farmer")],
    ...overrides,
});

const PENDING = order("ord-aaaa1111", { notes: "Call on arrival" });
const CONFIRMED = order("ord-bbbb2222", { status: "CONFIRMED", totalPrice: "30.00" });
const DELIVERED = order("ord-cccc3333", { status: "DELIVERED", paymentMethod: "PAY_ONLINE" });
const CANCELLED = order("ord-dddd4444", { status: "CANCELLED" });
const SHARED = order("ord-eeee5555", {
    totalPrice: "92.50",
    items: [
        item("e1", "Fresh Tomatoes", "f1", "Kofi Farmer"),
        item("e2", "Shea Butter", "f2", "Esi Agro", { quantityOrdered: "2", unitPriceAtOrder: "15.00", totalPrice: "30.00" }),
    ],
});
const ALL = [PENDING, CONFIRMED, DELIVERED, CANCELLED];

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

/** Answers like GET /api/orders: filtered by status, then one page. */
const serve = (orders) => async ({ status, page = 1, limit = 20 } = {}) => {
    const matching = status ? orders.filter((o) => o.status === status) : orders;
    return {
        orders: matching.slice((page - 1) * limit, page * limit),
        pagination: { page, limit, total: matching.length, totalPages: Math.ceil(matching.length / limit) },
    };
};

const renderOrders = async ({ role = "BUYER", path = "/orders", orders = ALL, state } = {}) => {
    useAuth.mockReturnValue({ user: { id: role === "FARMER" ? "f1" : "b1", role } });
    ordersService.getMyOrders.mockImplementation(serve(orders));
    ordersService.getOrderById.mockImplementation(async (id) => {
        const found = orders.find((o) => o.id === id);
        if (!found) throw apiError("Order not found", 404);
        return { order: found };
    });
    render(
        <MemoryRouter initialEntries={[state ? { pathname: path, state } : path]}>
            <Routes>
                <Route path="/orders" element={<Orders />} />
                <Route path="/orders/:id" element={<Orders />} />
            </Routes>
            <LocationProbe />
        </MemoryRouter>,
    );
    await screen.findByRole("heading", { level: 1 });
    return userEvent.setup();
};

const lastQuery = () => ordersService.getMyOrders.mock.calls.at(-1)[0];
const card = async (number) => (await screen.findByText(`Order #${number}`)).closest("button");
const openCard = async (user, number) => {
    await user.click(await card(number));
    return document.getElementById(`order-details-ord-${number.toLowerCase()}`);
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    ordersService.updateOrderStatus.mockResolvedValue({ message: "ok" });
    paymentsService.getPaymentStatus.mockResolvedValue({ payment: { status: "SUCCESS" } });
});

describe("Orders page for buyers", () => {
    test("lists each order with its number, status, total and item count", async () => {
        await renderOrders();
        expect(screen.getByRole("heading", { level: 1, name: "My Orders" })).toBeInTheDocument();
        const pending = await card("AAAA1111");
        expect(within(pending).getAllByText("Pending")).toHaveLength(2); // the badge, and the phone-size label
        expect(within(pending).getByText("GH₵62.50")).toBeInTheDocument();
        expect(within(pending).getByText("1 item")).toBeInTheDocument();
        expect(pending).toHaveAttribute("aria-expanded", "false");
        expect(screen.getByRole("link", { name: /shop more/i })).toHaveAttribute("href", "/marketplace");
        expect(lastQuery()).toEqual({ page: 1, limit: 20 });
    });

    test("opens an order to show payment, delivery, sellers and items with units", async () => {
        const user = await renderOrders({ orders: [SHARED] });
        const details = await openCard(user, "EEEE5555");
        expect(await card("EEEE5555")).toHaveAttribute("aria-expanded", "true");
        expect(within(details).getByText("cash on delivery")).toBeInTheDocument();
        expect(within(details).getByText("12 Palm St, Accra")).toBeInTheDocument();
        expect(within(details).getByText("Sellers")).toBeInTheDocument();
        expect(within(details).getByText("Kofi Farmer, Esi Agro")).toBeInTheDocument();
        expect(within(details).getByText("5 kg × GH₵12.50 / kg")).toBeInTheDocument();
        expect(within(details).getByText("2 kg × GH₵15.00 / kg")).toBeInTheDocument();
    });

    test("asks the server for one status at a time, and says which tab is chosen", async () => {
        const user = await renderOrders();
        await card("AAAA1111");
        const tabs = screen.getByRole("group", { name: "Filter orders by status" });
        expect(within(tabs).getByRole("button", { name: "All (4)" })).toHaveAttribute("aria-pressed", "true");

        await user.click(within(tabs).getByRole("button", { name: "Confirmed" }));
        await waitFor(() => expect(lastQuery()).toEqual({ page: 1, limit: 20, status: "CONFIRMED" }));
        expect(await card("BBBB2222")).toBeInTheDocument();
        expect(screen.queryByText("Order #AAAA1111")).not.toBeInTheDocument();
        expect(within(tabs).getByRole("button", { name: "Confirmed (1)" })).toHaveAttribute("aria-pressed", "true");

        await user.click(within(tabs).getByRole("button", { name: "Dispatched" }));
        expect(await screen.findByText("No dispatched orders.")).toBeInTheDocument();
    });

    test("pages through more orders than fit on one page", async () => {
        const many = Array.from({ length: 25 }, (_, i) => order(`ord-${String(i).padStart(8, "0")}`));
        const user = await renderOrders({ orders: many });
        await card("00000000");
        expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Next" }));
        expect(await card("00000024")).toBeInTheDocument();
        expect(lastQuery()).toEqual({ page: 2, limit: 20 });

        await user.click(screen.getByRole("button", { name: "Pending" }));
        await waitFor(() => expect(lastQuery()).toEqual({ page: 1, limit: 20, status: "PENDING" }));
    });

    test("says when there are no orders and points to the marketplace", async () => {
        await renderOrders({ orders: [] });
        expect(await screen.findByText("You have no orders yet.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /browse marketplace/i })).toHaveAttribute("href", "/marketplace");
    });

    test("explains a failed load in plain words and can try again", async () => {
        useAuth.mockReturnValue({ user: { id: "b1", role: "BUYER" } });
        ordersService.getMyOrders.mockRejectedValue(apiError("Internal server error", 500));
        render(
            <MemoryRouter initialEntries={["/orders"]}>
                <Orders />
            </MemoryRouter>,
        );
        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("We couldn't load your orders. Check your connection and try again.");
        expect(screen.queryByText("You have no orders yet.")).not.toBeInTheDocument();

        ordersService.getMyOrders.mockImplementation(serve(ALL));
        await userEvent.click(within(alert).getByRole("button", { name: "Try again" }));
        expect(await card("AAAA1111")).toBeInTheDocument();
    });

    test("asks before cancelling, then cancels and updates the order in place", async () => {
        const user = await renderOrders();
        const details = await openCard(user, "AAAA1111");
        await user.click(within(details).getByRole("button", { name: "Cancel order" }));

        const confirm = screen.getByRole("alertdialog", { name: "Cancel order #AAAA1111?" });
        expect(confirm).toHaveAccessibleDescription(/The seller won't send it.*can't be undone/);
        await user.click(within(confirm).getByRole("button", { name: "Keep order" }));
        expect(ordersService.updateOrderStatus).not.toHaveBeenCalled();

        await user.click(within(details).getByRole("button", { name: "Cancel order" }));
        ordersService.getMyOrders.mockImplementation(serve([{ ...PENDING, status: "CANCELLED" }, CONFIRMED]));
        await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancel order" }));
        await waitFor(() =>
            expect(ordersService.updateOrderStatus).toHaveBeenCalledWith("ord-aaaa1111", { status: "CANCELLED" }),
        );
        // Still open, now cancelled, with nothing left to do.
        await waitFor(() => expect(within(details).queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument());
        expect(document.getElementById("order-details-ord-aaaa1111")).toBeInTheDocument();
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });

    test("can't cancel once the seller has confirmed", async () => {
        const user = await renderOrders();
        const details = await openCard(user, "BBBB2222");
        expect(within(details).queryByRole("button")).not.toBeInTheDocument();
    });

    test("shows why a status change failed", async () => {
        ordersService.updateOrderStatus.mockRejectedValue(apiError("You can only cancel a pending order", 400));
        const user = await renderOrders();
        const details = await openCard(user, "AAAA1111");
        await user.click(within(details).getByRole("button", { name: "Cancel order" }));
        await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancel order" }));
        expect(await within(details).findByRole("alert")).toHaveTextContent("You can only cancel a pending order");
    });

    test("offers a review and a dispute once delivered, with the payment status", async () => {
        const user = await renderOrders();
        const details = await openCard(user, "CCCC3333");
        expect(within(details).getByRole("link", { name: /leave review/i })).toHaveAttribute("href", "/reviews/new?orderId=ord-cccc3333");
        expect(within(details).getByRole("link", { name: /open dispute/i })).toHaveAttribute("href", "/disputes/new?orderId=ord-cccc3333");
        expect(paymentsService.getPaymentStatus).toHaveBeenCalledWith("ord-cccc3333");
        expect(await within(details).findByText("success")).toBeInTheDocument();
    });

    test("confirms a payment from the address and clears the reference", async () => {
        paymentsService.verifyPayment.mockResolvedValue({ message: "Payment verified successfully", status: "SUCCESS" });
        const user = await renderOrders({ path: "/orders?reference=ref-123" });
        expect(await screen.findByRole("status")).toHaveTextContent("Your payment went through.");
        expect(paymentsService.verifyPayment).toHaveBeenCalledWith("ref-123");
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/orders$/));

        await user.click(screen.getByRole("button", { name: "Dismiss payment message" }));
        expect(screen.queryByText("Your payment went through.")).not.toBeInTheDocument();
    });

    test("shows the message checkout left when it opened the new order, once", async () => {
        const user = await renderOrders({
            path: "/orders/ord-aaaa1111",
            state: { paymentNotice: { type: "success", message: "Your order was placed." } },
        });
        expect(await screen.findByRole("status")).toHaveTextContent("Your order was placed.");
        await user.click(screen.getByRole("button", { name: "Dismiss payment message" }));
        expect(screen.queryByText("Your order was placed.")).not.toBeInTheDocument();
    });

    test("offers to pay for an online order that isn't paid yet", async () => {
        const UNPAID = order("ord-ffff6666", { paymentMethod: "PAY_ONLINE" });
        paymentsService.getPaymentStatus.mockResolvedValue({ payment: { status: "PENDING" } });
        paymentsService.initializePayment.mockResolvedValue({ paymentUrl: "https://pay.test/xyz", reference: "ref-9" });
        const assign = vi.fn();
        vi.stubGlobal("location", { ...window.location, assign });
        try {
            const user = await renderOrders({ orders: [UNPAID] });
            const details = await openCard(user, "FFFF6666");
            expect(await within(details).findByText("This order isn't paid yet.")).toBeInTheDocument();
            await user.click(within(details).getByRole("button", { name: "Pay now" }));
            await waitFor(() => expect(assign).toHaveBeenCalledWith("https://pay.test/xyz"));
            expect(paymentsService.initializePayment).toHaveBeenCalledWith({ orderId: "ord-ffff6666" });
            expect(sessionStorage.getItem("pendingPaymentOrderId")).toBe("ord-ffff6666");
        } finally {
            vi.unstubAllGlobals();
        }
    });

    test("says why a payment couldn't start, and doesn't offer to pay a paid order", async () => {
        const UNPAID = order("ord-ffff6666", { paymentMethod: "PAY_ONLINE" });
        paymentsService.getPaymentStatus.mockImplementation(async (id) => ({
            payment: { status: id === "ord-ffff6666" ? "FAILED" : "SUCCESS" },
        }));
        paymentsService.initializePayment.mockRejectedValue(apiError("This order has already been paid", 400));
        const user = await renderOrders({ orders: [UNPAID, DELIVERED] });
        const details = await openCard(user, "FFFF6666");
        await user.click(await within(details).findByRole("button", { name: "Pay now" }));
        expect(await within(details).findByRole("alert")).toHaveTextContent("This order has already been paid");

        const paid = await openCard(user, "CCCC3333");
        await within(paid).findByText("success");
        expect(within(paid).queryByRole("button", { name: "Pay now" })).not.toBeInTheDocument();
    });

    test("doesn't offer to pay for a cash order", async () => {
        const user = await renderOrders();
        const details = await openCard(user, "AAAA1111");
        expect(within(details).queryByRole("button", { name: "Pay now" })).not.toBeInTheDocument();
    });

    test("treats a payment checked before as paid", async () => {
        paymentsService.verifyPayment.mockResolvedValue({ message: "Payment already verified", payment: { status: "SUCCESS" } });
        await renderOrders({ path: "/orders?reference=ref-123" });
        expect(await screen.findByRole("status")).toHaveTextContent("Your payment went through.");
    });

    test("reports a failed payment once, then stops asking", async () => {
        sessionStorage.setItem("pendingPaymentReference", "ref-456");
        paymentsService.verifyPayment.mockRejectedValue(apiError("Payment failed", 400));
        await renderOrders();
        expect(await screen.findByText(/Payment failed\. If money left your account, contact support/)).toBeInTheDocument();
        expect(paymentsService.verifyPayment).toHaveBeenCalledWith("ref-456");
        expect(sessionStorage.getItem("pendingPaymentReference")).toBeNull();
    });

    test("keeps the payment to check again when the connection drops", async () => {
        sessionStorage.setItem("pendingPaymentReference", "ref-456");
        paymentsService.verifyPayment.mockRejectedValue(new TypeError("Failed to fetch"));
        await renderOrders();
        expect(await screen.findByText(/We couldn't check your payment/)).toBeInTheDocument();
        expect(sessionStorage.getItem("pendingPaymentReference")).toBe("ref-456");
    });

    test("an order's own address shows just that order, opened, with its photos and a way back", async () => {
        const withPhoto = order("ord-ffff6666", {
            items: [item("p1", "Okra", "f1", "Kofi Farmer", { listing: { id: "l9", title: "Okra", unit: "KG", images: [{ url: "https://res.cloudinary.com/demo/okra.jpg", isPrimary: true }], seller: { id: "f1", fullName: "Kofi Farmer" } } })],
        });
        await renderOrders({ path: "/orders/ord-ffff6666", orders: [...ALL, withPhoto] });
        expect(await screen.findByRole("img", { name: "Okra" })).toHaveAttribute("src", "https://res.cloudinary.com/demo/okra.jpg");
        expect(ordersService.getOrderById).toHaveBeenCalledWith("ord-ffff6666");
        expect(ordersService.getMyOrders).not.toHaveBeenCalled();
        expect(screen.queryByText("Order #AAAA1111")).not.toBeInTheDocument();
        expect(screen.queryByRole("group", { name: "Filter orders by status" })).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "All orders" })).toHaveAttribute("href", "/orders");
    });

    test("an order's address that leads nowhere says so", async () => {
        await renderOrders({ path: "/orders/ord-nope" });
        expect(await screen.findByRole("heading", { name: "We couldn't find that order" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "See all orders" })).toHaveAttribute("href", "/orders");
        expect(screen.queryByText("You have no orders yet.")).not.toBeInTheDocument();
    });

    test("cancelling from an order's own page updates that page", async () => {
        const user = await renderOrders({ path: "/orders/ord-aaaa1111" });
        const details = await waitFor(() => {
            const el = document.getElementById("order-details-ord-aaaa1111");
            expect(el).not.toBeNull();
            return el;
        });
        ordersService.getOrderById.mockResolvedValue({ order: { ...PENDING, status: "CANCELLED" } });
        await user.click(within(details).getByRole("button", { name: "Cancel order" }));
        await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancel order" }));
        await waitFor(() => expect(within(details).queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument());
        expect(within(await card("AAAA1111")).getAllByText("Cancelled").length).toBeGreaterThan(0);
    });
});

describe("Orders page for farmers", () => {
    const farmerRow = (number) => screen.getByRole("rowheader", { name: `#${number}` }).closest("tr");
    const openRow = async (user, number) => {
        await user.click(within(farmerRow(number)).getByRole("button", { name: `View order #${number}` }));
        return document.getElementById(`farmer-order-ord-${number.toLowerCase()}`);
    };

    test("lists incoming orders in a table with the buyer", async () => {
        await renderOrders({ role: "FARMER" });
        expect(screen.getByRole("heading", { level: 1, name: "Farmer Orders Dashboard" })).toBeInTheDocument();
        await screen.findByText("#AAAA1111");
        expect(screen.getByText("4 total")).toBeInTheDocument();
        const row = farmerRow("AAAA1111");
        expect(within(row).getByText("Ama Buyer")).toBeInTheDocument();
        expect(within(row).getByText("GH₵62.50")).toBeInTheDocument();
        expect(within(row).getByText("Pending")).toBeInTheDocument();
    });

    test("starts on the status a dashboard link asks for, and keeps the filter in the address", async () => {
        const user = await renderOrders({ role: "FARMER", path: "/orders?status=confirmed" });
        await screen.findByText("#BBBB2222");
        expect(lastQuery()).toEqual({ page: 1, limit: 20, status: "CONFIRMED" });
        expect(screen.getByText("1 confirmed")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Pending" }));
        expect(screen.getByTestId("location")).toHaveTextContent("/orders?status=PENDING");
        expect(await screen.findByText("#AAAA1111")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "All" }));
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/orders$/);
    });

    test("shows where to deliver, what to collect and the items, then moves the order on", async () => {
        const user = await renderOrders({ role: "FARMER" });
        await screen.findByText("#AAAA1111");
        const details = await openRow(user, "AAAA1111");
        expect(within(farmerRow("AAAA1111")).getByRole("button", { name: "Hide order #AAAA1111" })).toHaveAttribute("aria-expanded", "true");
        expect(within(details).getByText("12 Palm St, Accra")).toBeInTheDocument();
        expect(within(details).getByText("Call on arrival")).toBeInTheDocument();
        expect(within(details).getByText("cash on delivery")).toBeInTheDocument();
        expect(within(details).getByText("Collect GH₵62.50 in cash when you deliver.")).toBeInTheDocument();
        expect(within(details).getByText("5 kg × GH₵12.50 / kg")).toBeInTheDocument();
        expect(within(details).getAllByRole("button").map((b) => b.textContent)).toEqual(["Confirm order", "Cancel order"]);

        await user.click(within(details).getByRole("button", { name: "Confirm order" }));
        await waitFor(() =>
            expect(ordersService.updateOrderStatus).toHaveBeenCalledWith("ord-aaaa1111", { status: "CONFIRMED" }),
        );
    });

    test("only offers forward steps", async () => {
        const user = await renderOrders({ role: "FARMER", orders: [...ALL, order("ord-gggg7777", { status: "DISPATCHED" })] });
        await screen.findByText("#AAAA1111");
        const buttonsIn = async (number) =>
            within(await openRow(user, number)).queryAllByRole("button").map((b) => b.textContent);
        expect(await buttonsIn("BBBB2222")).toEqual(["Mark as dispatched", "Cancel order"]);
        expect(await buttonsIn("GGGG7777")).toEqual(["Mark as delivered"]);
        expect(await buttonsIn("CCCC3333")).toEqual([]);
        expect(await buttonsIn("DDDD4444")).toEqual([]);
    });

    test("in an order shared with other sellers, shows only the farmer's own part", async () => {
        const user = await renderOrders({ role: "FARMER", orders: [SHARED] });
        await screen.findByText("#EEEE5555");
        const row = farmerRow("EEEE5555");
        expect(within(row).getByText("GH₵62.50")).toBeInTheDocument();
        expect(within(row).getByText("1")).toBeInTheDocument();

        const details = await openRow(user, "EEEE5555");
        expect(within(details).getByText("Your items in this order")).toBeInTheDocument();
        expect(within(details).queryByText("Shea Butter")).not.toBeInTheDocument();
        expect(within(details).getByText(/also has items from other sellers/)).toBeInTheDocument();
        expect(within(details).getByText("Collect GH₵62.50 in cash when you deliver your items.")).toBeInTheDocument();

        await user.click(within(details).getByRole("button", { name: "Cancel order" }));
        expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription(/including other sellers' items/);
    });

    test("never verifies payments", async () => {
        sessionStorage.setItem("pendingPaymentReference", "ref-456");
        await renderOrders({ role: "FARMER" });
        await screen.findByText("#AAAA1111");
        expect(paymentsService.verifyPayment).not.toHaveBeenCalled();
    });
});
