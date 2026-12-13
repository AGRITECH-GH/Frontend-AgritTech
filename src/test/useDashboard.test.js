/**
 * Tests for the useDashboard hook.
 * The listings, orders and barter services are faked so the hook runs its real fetch.
 */
import { createElement } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { AuthContext } from "@/context/useAuth";
import { listingsService, ordersService, barterService } from "@/lib";
import { useDashboard } from "../hooks/useDashboard";

vi.mock("@/lib", () => ({
  listingsService: { getListings: vi.fn() },
  ordersService: { getMyOrders: vi.fn() },
  barterService: { getBarterRequests: vi.fn(), updateBarterStatus: vi.fn() },
}));

const FARMER = { id: "farmer-1", fullName: "Farmer Joe" };
const MINE = { seller: { id: FARMER.id } };

const API_LISTINGS = [
  { id: "l1", title: "Wheat grain", quantity: 100, quantityAvailable: 80, unit: "KG", pricePerUnit: 120, status: "ACTIVE", ...MINE },
  { id: "l2", title: "Yellow corn", quantity: 100, quantityAvailable: 0, unit: "KG", pricePerUnit: 98, status: "ACTIVE", ...MINE },
  { id: "l3", title: "Paused beans", quantity: 10, quantityAvailable: 10, status: "PAUSED", ...MINE },
  { id: "l4", title: "Someone else's rice", quantity: 10, quantityAvailable: 10, status: "ACTIVE", seller: { id: "other" } },
];

const API_OFFERS = [
  { id: "b1", status: "PENDING", requester: { id: "x", fullName: "Kofi" }, targetListing: { id: "l1", title: "Wheat grain", ...MINE } },
  { id: "b2", status: "PENDING", requester: { id: "y", fullName: "Esi" }, targetListing: { id: "l2", title: "Yellow corn", ...MINE } },
];

const renderLoadedHook = async (user = FARMER) => {
  const wrapper = ({ children }) => createElement(AuthContext.Provider, { value: { user } }, children);
  const hook = renderHook(() => useDashboard(), { wrapper });
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  return hook;
};

beforeEach(() => {
  listingsService.getListings.mockResolvedValue({ listings: API_LISTINGS, pagination: { total: 12 } });
  ordersService.getMyOrders.mockImplementation(({ status }) =>
    Promise.resolve(
      status === "PENDING"
        ? { orders: [{ id: "o1" }], pagination: { total: 4 } }
        : { orders: [{ id: "o9", status: "DELIVERED", totalPrice: 50, createdAt: "2026-12-01T10:00:00Z" }] },
    ),
  );
  barterService.getBarterRequests.mockResolvedValue({ barterRequests: API_OFFERS });
  barterService.updateBarterStatus.mockResolvedValue({});
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("useDashboard", () => {
  test("asks only for the farmer's active listings and pending work", async () => {
    await renderLoadedHook();
    expect(listingsService.getListings).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: "farmer-1", status: "ACTIVE", limit: 5 }),
    );
    expect(ordersService.getMyOrders).toHaveBeenCalledWith({ status: "PENDING", limit: 1 });
    expect(barterService.getBarterRequests).toHaveBeenCalledWith({ status: "PENDING" });
  });

  test("keeps only the farmer's own active listings", async () => {
    const { result } = await renderLoadedHook();
    expect(result.current.products.map((p) => p.name)).toEqual(["Wheat grain", "Yellow corn"]);
    expect(result.current.products[1].stockLeft.label).toBe("Sold out");
  });

  test("counts come from the server's totals, not the page it sent", async () => {
    const { result } = await renderLoadedHook();
    expect(result.current.stats.map((s) => [s.label, s.value])).toEqual([
      ["Active listings", "12"],
      ["Orders to handle", "4"],
      ["Offers waiting", "2"],
    ]);
  });

  test("recent orders become activity that links to each order", async () => {
    const { result } = await renderLoadedHook();
    expect(result.current.activity).toEqual([expect.objectContaining({ id: "o9", status: "DELIVERED", to: "/orders/o9" })]);
  });

  test("answering an offer takes it off the list", async () => {
    const { result } = await renderLoadedHook();
    let outcome;
    await act(async () => {
      outcome = await result.current.updateBarterStatus("b1", "rejected");
    });
    expect(outcome).toEqual({ success: true });
    expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
    expect(result.current.offers.map((o) => o.id)).toEqual(["b2"]);
    expect(result.current.stats[2].value).toBe("1");
  });

  test("a failed answer keeps the offer and says why", async () => {
    barterService.updateBarterStatus.mockRejectedValue({ status: 404 });
    const { result } = await renderLoadedHook();
    let outcome;
    await act(async () => {
      outcome = await result.current.updateBarterStatus("b1", "accepted");
    });
    expect(outcome.success).toBe(false);
    expect(outcome.error).toMatch(/no longer exists/);
    expect(result.current.offers).toHaveLength(2);
    expect(result.current.updating).toBe(null);
  });

  test("a failed load says so, and retry loads again", async () => {
    listingsService.getListings.mockRejectedValueOnce(new Error("offline"));
    const { result } = await renderLoadedHook();
    expect(result.current.error).not.toBe("");

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("");
    expect(result.current.products).toHaveLength(2);
  });
});
