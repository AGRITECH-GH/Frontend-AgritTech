/**
 * Acceptance tests for the Orders page with the real useOrders hook. The
 * orders and payments services and auth are faked; the navbars and footer
 * are stubbed out.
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
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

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
    items: [
        {
            id: `${id}-i1`,
            quantityOrdered: "5",
            unitPriceAtOrder: "12.50",
            totalPrice: "62.50",
            listing: { id: "l1", title: "Fresh Tomatoes", unit: "KG", images: [], seller: { id: "f1", fullName: "Kofi Farmer" } },
        },
    ],
    ...overrides,
});

const PENDING = order("ord-aaaa1111");
const CONFIRMED = order("ord-bbbb2222", { status: "CONFIRMED", totalPrice: "30.00" });
const DELIVERED = order("ord-cccc3333", { status: "DELIVERED", paymentMethod: "PAY_ONLINE" });

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderOrders = async ({ role = "BUYER", path = "/orders", orders = [PENDING, CONFIRMED, DELIVERED] } = {}) => {
    useAuth.mockReturnValue({ user: { id: role === "FARMER" ? "f1" : "b1", role } });
    ordersService.getMyOrders.mockResolvedValue({ orders, pagination: { page: 1, totalPages: 1, total: orders.length } });
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/orders" element={<Orders />} />
                <Route path="/orders/:id" element={<Orders />} />
            </Routes>
            <LocationProbe />
        </MemoryRouter>,
    );
    await waitFor(() => expect(ordersService.getMyOrders).toHaveBeenCalled());
    return userEvent.setup();
};


beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    ordersService.updateOrderStatus.mockResolvedValue({ message: "ok" });
    ordersService.getOrderById.mockImplementation(async (id) => ({
        order: [PENDING, CONFIRMED, DELIVERED].find((o) => o.id === id),
    }));
    paymentsService.getPaymentStatus.mockResolvedValue({ payment: { status: "SUCCESS" } });
});

describe("Orders page for buyers", () => {
    test("lists each order with its number, status, total and item count", async () => {
        await renderOrders();
        expect(screen.getByRole("heading", { level: 1, name: "My Orders" })).toBeInTheDocument();
        const row = await screen.findByText("Order #AAAA1111");
        const button = row.closest("button");
        expect(within(button).getByText("Pending")).toBeInTheDocument();
        expect(within(button).getByText("GH₵62.50")).toBeInTheDocument();
        expect(within(button).getByText("1 item")).toBeInTheDocument();
        expect(screen.getByText("Order #BBBB2222")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /shop more/i })).toHaveAttribute("href", "/marketplace");
    });

    test("opens an order to show payment, delivery, seller and items", async () => {
        const user = await renderOrders();
        await user.click(await screen.findByText("Order #AAAA1111"));
        expect(screen.getByText("cash on delivery")).toBeInTheDocument();
        expect(screen.getByText("12 Palm St, Accra")).toBeInTheDocument();
        expect(screen.getByText("Kofi Farmer")).toBeInTheDocument();
        expect(screen.getByText("Fresh Tomatoes")).toBeInTheDocument();
        expect(screen.getByText(/Qty: 5 ×/)).toHaveTextContent("Qty: 5 × GH₵12.50");
    });

    test("filters by status", async () => {
        const user = await renderOrders();
        await screen.findByText("Order #AAAA1111");
        await user.click(screen.getByRole("button", { name: "Confirmed" }));
        expect(screen.queryByText("Order #AAAA1111")).not.toBeInTheDocument();
        expect(screen.getByText("Order #BBBB2222")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Dispatched" }));
        expect(screen.getByText("No dispatched orders.")).toBeInTheDocument();
    });

    test("says when there are no orders and points to the marketplace", async () => {
        await renderOrders({ orders: [] });
        expect(await screen.findByText("You have no orders yet.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /browse marketplace/i })).toHaveAttribute("href", "/marketplace");
    });

    test("shows the error when orders can't be loaded", async () => {
        useAuth.mockReturnValue({ user: { id: "b1", role: "BUYER" } });
        ordersService.getMyOrders.mockRejectedValue(new Error("Internal server error"));
        render(
            <MemoryRouter initialEntries={["/orders"]}>
                <Orders />
            </MemoryRouter>,
        );
        expect(await screen.findByText("Internal server error")).toBeInTheDocument();
    });

    test("can cancel a pending order, which reloads the list", async () => {
        const user = await renderOrders();
        await user.click(await screen.findByText("Order #AAAA1111"));
        await user.click(screen.getByRole("button", { name: /mark cancelled/i }));
        await waitFor(() =>
            expect(ordersService.updateOrderStatus).toHaveBeenCalledWith("ord-aaaa1111", { status: "CANCELLED" }),
        );
        await waitFor(() => expect(ordersService.getMyOrders).toHaveBeenCalledTimes(2));
    });

    test("can't cancel once the seller has confirmed", async () => {
        const user = await renderOrders();
        await user.click(await screen.findByText("Order #BBBB2222"));
        expect(screen.queryByRole("button", { name: /mark cancelled/i })).not.toBeInTheDocument();
    });

    test("shows why a status change failed", async () => {
        ordersService.updateOrderStatus.mockRejectedValue(new Error("You can only cancel a pending order"));
        const user = await renderOrders();
        await user.click(await screen.findByText("Order #AAAA1111"));
        await user.click(screen.getByRole("button", { name: /mark cancelled/i }));
        expect(await screen.findByText("You can only cancel a pending order")).toBeInTheDocument();
    });

    test("offers a review and a dispute once delivered, with the payment status", async () => {
        const user = await renderOrders();
        await user.click(await screen.findByText("Order #CCCC3333"));
        expect(screen.getByRole("link", { name: /leave review/i })).toHaveAttribute("href", "/reviews/new?orderId=ord-cccc3333");
        expect(screen.getByRole("link", { name: /open dispute/i })).toHaveAttribute("href", "/disputes/new?orderId=ord-cccc3333");
        expect(paymentsService.getPaymentStatus).toHaveBeenCalledWith("ord-cccc3333");
        expect(await screen.findByText("success")).toBeInTheDocument();
    });

    test("verifies a payment reference from the address and clears it", async () => {
        paymentsService.verifyPayment.mockResolvedValue({ message: "Payment verified successfully", status: "SUCCESS" });
        const user = await renderOrders({ path: "/orders?reference=ref-123" });
        expect(await screen.findByText("Payment verified successfully")).toBeInTheDocument();
        expect(paymentsService.verifyPayment).toHaveBeenCalledWith("ref-123");
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/orders$/));

        await user.click(screen.getByRole("button", { name: "Dismiss" }));
        expect(screen.queryByText("Payment verified successfully")).not.toBeInTheDocument();
    });

    test("verifies a payment remembered from checkout", async () => {
        sessionStorage.setItem("pendingPaymentReference", "ref-456");
        paymentsService.verifyPayment.mockRejectedValue(new Error("Payment failed"));
        await renderOrders();
        expect(await screen.findByText("Payment failed")).toBeInTheDocument();
        expect(paymentsService.verifyPayment).toHaveBeenCalledWith("ref-456");
    });

    test("an order's own address shows just that order, opened", async () => {
        await renderOrders({ path: "/orders/ord-bbbb2222" });
        expect(await screen.findByText("Fresh Tomatoes")).toBeInTheDocument();
        expect(ordersService.getOrderById).toHaveBeenCalledWith("ord-bbbb2222");
        expect(screen.getByText("Order #BBBB2222")).toBeInTheDocument();
        expect(screen.queryByText("Order #AAAA1111")).not.toBeInTheDocument();
    });
});

describe("Orders page for farmers", () => {
    const farmerRow = (number) => screen.getByText(`#${number}`).closest("tr");

    test("lists incoming orders in a table with the buyer", async () => {
        await renderOrders({ role: "FARMER" });
        expect(screen.getByRole("heading", { level: 1, name: "Farmer Orders Dashboard" })).toBeInTheDocument();
        await screen.findByText("#AAAA1111");
        expect(screen.getByText("3 total")).toBeInTheDocument();
        const row = farmerRow("AAAA1111");
        expect(within(row).getByText("Ama Buyer")).toBeInTheDocument();
        expect(within(row).getByText("GH₵62.50")).toBeInTheDocument();
        expect(within(row).getByText("Pending")).toBeInTheDocument();
    });

    test("starts on the status a dashboard link asks for, and keeps the filter in the address", async () => {
        const user = await renderOrders({ role: "FARMER", path: "/orders?status=confirmed" });
        await screen.findByText("#BBBB2222");
        expect(screen.queryByText("#AAAA1111")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Pending" }));
        expect(screen.getByTestId("location")).toHaveTextContent("/orders?status=PENDING");
        expect(screen.getByText("#AAAA1111")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "All" }));
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/orders$/);
    });

    test("shows an order's items and moves it on", async () => {
        const user = await renderOrders({ role: "FARMER" });
        await screen.findByText("#AAAA1111");
        await user.click(within(farmerRow("AAAA1111")).getByRole("button", { name: /view items/i }));
        expect(screen.getByText(/Quantity: 5/)).toHaveTextContent("Quantity: 5 @ Unit Price: GH₵12.50 = GH₵62.50");

        await user.click(screen.getByRole("button", { name: /mark confirmed/i }));
        await waitFor(() =>
            expect(ordersService.updateOrderStatus).toHaveBeenCalledWith("ord-aaaa1111", { status: "CONFIRMED" }),
        );
    });

    test("never verifies payments", async () => {
        sessionStorage.setItem("pendingPaymentReference", "ref-456");
        await renderOrders({ role: "FARMER" });
        await screen.findByText("#AAAA1111");
        expect(paymentsService.verifyPayment).not.toHaveBeenCalled();
    });
});
