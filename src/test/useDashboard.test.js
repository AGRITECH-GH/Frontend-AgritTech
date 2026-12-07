/**
 * Tests for the useDashboard hook.
 */
import { renderHook, act } from "@testing-library/react";
import { useDashboard } from "../hooks/useDashboard";

describe("useDashboard", () => {
    test("returns the correct initial user", () => {
        const { result } = renderHook(() => useDashboard());
        expect(result.current.user.name).toBe("Farmer Joe");
    });

    test("returns initial weather data", () => {
        const { result } = renderHook(() => useDashboard());
        expect(result.current.weather.temp).toBe(28);
        expect(result.current.weather.condition).toBe("Sunny");
    });

    test("newBarterCount equals the number of barter offers", () => {
        const { result } = renderHook(() => useDashboard());
        expect(result.current.newBarterCount).toBe(result.current.barterOffers.length);
    });

    test("declineOffer removes the offer with the given id", () => {
        const { result } = renderHook(() => useDashboard());
        const initialCount = result.current.barterOffers.length;

        act(() => {
            result.current.declineOffer(1);
        });

        expect(result.current.barterOffers).toHaveLength(initialCount - 1);
        expect(result.current.barterOffers.find((o) => o.id === 1)).toBeUndefined();
    });

    test("declineOffer with unknown id does not change list", () => {
        const { result } = renderHook(() => useDashboard());
        const initialCount = result.current.barterOffers.length;

        act(() => {
            result.current.declineOffer(9999);
        });

        expect(result.current.barterOffers).toHaveLength(initialCount);
    });

    test("returns 3 stats items", () => {
        const { result } = renderHook(() => useDashboard());
        expect(result.current.stats).toHaveLength(3);
    });

    test("returns 3 products initially", () => {
        const { result } = renderHook(() => useDashboard());
        expect(result.current.products).toHaveLength(3);
    });
});
