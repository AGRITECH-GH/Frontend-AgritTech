/**
 * Tests for the useLedger hook.
 * The orders service is faked so the hook runs its real fetch and normalisation.
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { ordersService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { useLedger } from "../hooks/useLedger";

vi.mock("@/lib", () => ({
  ordersService: { getMyOrders: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const apiOrder = (id, title, totalPrice, status, paymentStatus) => ({
  id,
  createdAt: "2026-05-01T08:10:00Z",
  items: [{ quantityOrdered: "10", totalPrice: String(totalPrice), listing: { title, unit: "KG", seller: { id: "f1" } } }],
  totalPrice: String(totalPrice),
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
  useAuth.mockReturnValue({ user: { id: "f1", fullName: "Ama Mensah" } });
  ordersService.getMyOrders.mockResolvedValue({ orders: API_ORDERS, pagination: { totalPages: 1 } });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("useLedger", () => {
  test("turns API orders into ledger entries", async () => {
    const { result } = await renderLoadedHook();

    expect(result.current.filtered[0]).toMatchObject({
      id: "TRX-1",
      orderNumber: "TRX-1",
      name: "Wheat",
      quantity: "10 kg",
      totalPrice: 120,
      status: "DELIVERED",
      paymentStatus: "SUCCESS",
    });
  });

  test("works out the figures from paid, waiting and all orders", async () => {
    const { result } = await renderLoadedHook();

    expect(statValue(result, "sales")).toBe("GH₵345.00");
    expect(statValue(result, "pending")).toBe("1");
    expect(statValue(result, "transactions")).toBe("6");
  });

  test("searching filters the entries and adds up their paid sales", async () => {
    const { result } = await renderLoadedHook();

    search(result, "WHEAT");

    expect(result.current.filtered.map((t) => t.name)).toEqual(["Wheat", "Wheat Flour"]);
    expect(result.current.salesShown).toBe(185);
    expect(result.current.isFiltering).toBe(true);
  });

  test("a filter change starts again from the first page", async () => {
    ordersService.getMyOrders.mockResolvedValue({
      orders: Array.from({ length: 12 }, (_, i) => apiOrder(`T${i}`, `Lot ${i}`, 10, "DELIVERED", "SUCCESS")),
    });
    const { result } = await renderLoadedHook();
    act(() => {
      result.current.setCurrentPage(2);
    });
    expect(result.current.paginated).toHaveLength(2);

    act(() => {
      result.current.onStatusChange("paid");
    });

    expect(result.current.currentPage).toBe(1);
  });

  test("clearFilters shows every entry again", async () => {
    const { result } = await renderLoadedHook();
    search(result, "corn");
    act(() => {
      result.current.onDateChange("from", "2026-01-01");
    });

    act(() => {
      result.current.clearFilters();
    });

    expect(result.current.filtered).toHaveLength(6);
    expect(result.current.isFiltering).toBe(false);
  });

  test("reports a failed load in plain words and can retry", async () => {
    ordersService.getMyOrders.mockRejectedValueOnce(new Error("Network down"));

    const { result } = await renderLoadedHook();

    expect(result.current.filtered).toHaveLength(0);
    expect(result.current.error).toMatch(/couldn't load your sales/);

    await act(() => result.current.retry());

    expect(result.current.error).toBe("");
    expect(result.current.filtered).toHaveLength(6);
  });
});
