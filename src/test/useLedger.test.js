/**
 * Tests for the useLedger hook.
 * The orders service is faked so the hook runs its real fetch and normalisation.
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { ordersService } from "@/lib";
import { useLedger } from "../hooks/useLedger";

vi.mock("@/lib", () => ({
    ordersService: { getMyOrders: vi.fn() },
}));

const apiOrder = (id, productName, totalPrice, status, paymentStatus) => ({
    id,
    createdAt: "2026-05-01T08:10:00Z",
    items: [{ productName, quantity: 10, unit: "KG" }],
    totalPrice,
    status,
    payment: { status: paymentStatus },
});

const API_ORDERS = [
    apiOrder("TRX-1", "Wheat", 120, "DELIVERED", "SUCCESS"),
    apiOrder("TRX-2", "Corn", 90, "CONFIRMED", "SUCCESS"),
    apiOrder("TRX-3", "Soy Beans", 140, "PENDING", "PENDING"),
    apiOrder("TRX-4", "Millet", 70, "DELIVERED", "SUCCESS"),
    apiOrder("TRX-5", "Wheat Flour", 65, "DISPATCHED", "SUCCESS"),
    apiOrder("TRX-6", "Cassava", 81, "CANCELLED", "FAILED"),
];

const renderLoadedHook = async () => {
    const hook = renderHook(() => useLedger());
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    return hook;
};

const search = (result, query) => {
    act(() => {
        result.current.onSearch(query);
    });
};

const statValue = (result, id) => result.current.stats.find((s) => s.id === id).value;

beforeEach(() => {
    ordersService.getMyOrders.mockResolvedValue({ orders: API_ORDERS });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useLedger", () => {
    test("normalises API orders into transactions", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.filtered[0]).toMatchObject({
            id: "TRX-1",
            trxId: "TRX-1",
            name: "Wheat",
            quantity: "10 KG",
            totalPrice: 120,
            status: "delivered",
            paymentStatus: "success",
        });
    });

    test("initial paginated slice has PAGE_SIZE (4) items", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.paginated).toHaveLength(4);
        expect(result.current.totalPages).toBe(2);
    });

    test("total sales count only paid, non-cancelled orders", async () => {
        const { result } = await renderLoadedHook();

        // Wheat 120 + Corn 90 + Millet 70 + Wheat Flour 65
        expect(statValue(result, "sales")).toBe("₵345.00");
        expect(statValue(result, "pending")).toBe("1");
        expect(statValue(result, "transactions")).toBe("6");
    });

    test("onSearch filters transactions by name (case-insensitive)", async () => {
        const { result } = await renderLoadedHook();

        search(result, "WHEAT");

        expect(result.current.filtered.map((t) => t.name)).toEqual(["Wheat", "Wheat Flour"]);
    });

    test("onSearch with transaction ID filters correctly", async () => {
        const { result } = await renderLoadedHook();

        search(result, "trx-3");

        expect(result.current.filtered.map((t) => t.trxId)).toEqual(["TRX-3"]);
    });

    test("onSearch with empty string resets to all transactions", async () => {
        const { result } = await renderLoadedHook();

        search(result, "wheat");
        search(result, "");

        expect(result.current.filtered).toHaveLength(6);
    });

    test("totalFiltered sums the prices of the filtered transactions", async () => {
        const { result } = await renderLoadedHook();

        search(result, "wheat");

        expect(result.current.totalFiltered).toBe(185);
    });

    test("setCurrentPage shows the remaining transactions on page 2", async () => {
        const { result } = await renderLoadedHook();

        act(() => {
            result.current.setCurrentPage(2);
        });

        expect(result.current.paginated.map((t) => t.id)).toEqual(["TRX-5", "TRX-6"]);
    });

    test("onSearch resets currentPage to 1", async () => {
        const { result } = await renderLoadedHook();
        act(() => {
            result.current.setCurrentPage(2);
        });

        search(result, "corn");

        expect(result.current.currentPage).toBe(1);
    });

    test("shows no transactions and an error when the API fails", async () => {
        ordersService.getMyOrders.mockRejectedValue(new Error("Network down"));

        const { result } = await renderLoadedHook();

        expect(result.current.filtered).toHaveLength(0);
        expect(result.current.error).toBe("Network down");
    });
});
