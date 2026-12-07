/**
 * Tests for the useDashboard hook.
 * The listings, orders and barter services are faked so the hook runs its real fetch.
 */
import { createElement } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { AuthContext } from "@/context/AuthContext";
import { listingsService, ordersService, barterService } from "@/lib";
import { useDashboard } from "../hooks/useDashboard";

vi.mock("@/lib", () => ({
    listingsService: { getListings: vi.fn() },
    ordersService: { getMyOrders: vi.fn() },
    barterService: { getBarterRequests: vi.fn(), updateBarterStatus: vi.fn() },
}));

const FARMER = { id: "farmer-1", name: "Farmer Joe", avatarUrl: null };
const OWNED_BY_FARMER = { owner: { id: FARMER.id } };

const API_LISTINGS = [
    { id: "l1", title: "Wheat Grain", quantity: 100, quantityAvailable: 80, unit: "KG", pricePerUnit: 120, ...OWNED_BY_FARMER },
    { id: "l2", title: "Yellow Corn", quantity: 100, quantityAvailable: 50, unit: "KG", pricePerUnit: 98, ...OWNED_BY_FARMER },
    { id: "l3", title: "Soy Beans", quantity: 100, quantityAvailable: 10, unit: "KG", pricePerUnit: 110, ...OWNED_BY_FARMER },
    { id: "l4", title: "Someone Else's Rice", quantity: 10, quantityAvailable: 10, owner: { id: "other-farmer" } },
];

const API_BARTER_REQUESTS = [
    { id: "b1", status: "PENDING", message: "Trade maize for wheat", targetListing: OWNED_BY_FARMER },
    { id: "b2", status: "PENDING", message: "Trade cassava for corn", targetListing: OWNED_BY_FARMER },
];

const renderLoadedHook = async (user = FARMER) => {
    const wrapper = ({ children }) => createElement(AuthContext.Provider, { value: { user } }, children);
    const hook = renderHook(() => useDashboard(), { wrapper });
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    return hook;
};

beforeEach(() => {
    listingsService.getListings.mockResolvedValue({ listings: API_LISTINGS });
    ordersService.getMyOrders.mockResolvedValue({ orders: [] });
    barterService.getBarterRequests.mockResolvedValue({ barterRequests: API_BARTER_REQUESTS });
    barterService.updateBarterStatus.mockResolvedValue({});
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useDashboard", () => {
    test("returns the signed-in user", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.user.name).toBe("Farmer Joe");
    });

    test("returns initial weather data", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.weather.temp).toBe(28);
        expect(result.current.weather.condition).toBe("Sunny");
    });

    test("returns only the listings the user owns", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.products.map((p) => p.name)).toEqual(["Wheat Grain", "Yellow Corn", "Soy Beans"]);
    });

    test("newBarterCount equals the number of barter offers", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.newBarterCount).toBe(2);
    });

    test("returns 3 stats items", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.stats).toHaveLength(3);
    });

    test("declineOffer rejects the offer and removes it from the list", async () => {
        const { result } = await renderLoadedHook();

        await act(() => result.current.declineOffer("b1"));

        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
        expect(result.current.barterOffers.map((o) => o.id)).toEqual(["b2"]);
    });

    test("reviewOffer accepts the offer and removes it from the list", async () => {
        const { result } = await renderLoadedHook();

        await act(() => result.current.reviewOffer("b2"));

        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b2", { status: "ACCEPTED" });
        expect(result.current.barterOffers.map((o) => o.id)).toEqual(["b1"]);
    });

    test("declineOffer keeps the offer and reports the error when the API fails", async () => {
        barterService.updateBarterStatus.mockRejectedValue(new Error("Server error"));
        const { result } = await renderLoadedHook();

        await act(() => result.current.declineOffer("b1"));

        expect(result.current.barterOffers).toHaveLength(2);
        expect(result.current.actionNotice).toEqual({ type: "error", message: "Server error" });
    });

    test("reports the error when loading dashboard data fails", async () => {
        listingsService.getListings.mockRejectedValue(new Error("Network down"));

        const { result } = await renderLoadedHook();

        expect(result.current.error).toBe("Network down");
    });
});
