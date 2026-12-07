/**
 * Tests for the useLedger hook.
 */
import { renderHook, act } from "@testing-library/react";
import { useLedger } from "../hooks/useLedger";

describe("useLedger", () => {
    test("initial paginated slice has at most 4 items (PAGE_SIZE)", () => {
        const { result } = renderHook(() => useLedger());
        expect(result.current.paginated.length).toBeLessThanOrEqual(4);
    });

    test("onSearch filters transactions by name (case-insensitive)", () => {
        const { result } = renderHook(() => useLedger());

        act(() => {
            result.current.onSearch("wheat");
        });

        expect(result.current.filtered.length).toBeGreaterThan(0);
        result.current.filtered.forEach((t) => {
            expect(t.name.toLowerCase()).toContain("wheat");
        });
    });

    test("onSearch with transaction ID filters correctly", () => {
        const { result } = renderHook(() => useLedger());

        act(() => {
            result.current.onSearch("TRX-948201");
        });

        expect(result.current.filtered).toHaveLength(1);
        expect(result.current.filtered[0].trxId).toBe("#TRX-948201");
    });

    test("onSearch with empty string resets to all transactions", () => {
        const { result } = renderHook(() => useLedger());

        act(() => {
            result.current.onSearch("wheat");
        });
        act(() => {
            result.current.onSearch("");
        });

        // All 12 mock transactions should be back
        expect(result.current.filtered).toHaveLength(12);
    });

    test("totalFiltered equals the sum of totalPrice in filtered list", () => {
        const { result } = renderHook(() => useLedger());

        const expectedTotal = result.current.filtered.reduce(
            (sum, t) => sum + t.totalPrice,
            0
        );
        expect(result.current.totalFiltered).toBeCloseTo(expectedTotal, 2);
    });

    test("setCurrentPage advances to page 2", () => {
        const { result } = renderHook(() => useLedger());

        act(() => {
            result.current.setCurrentPage(2);
        });

        expect(result.current.currentPage).toBe(2);
        // Page 2 items should not overlap with page 1
        const page2Ids = result.current.paginated.map((t) => t.id);
        // All IDs on page 2 should be > 4 (page 1 takes ids 1-4 from the mock)
        page2Ids.forEach((id) => expect(id).toBeGreaterThan(4));
    });

    test("onSearch resets currentPage to 1", () => {
        const { result } = renderHook(() => useLedger());

        act(() => {
            result.current.setCurrentPage(2);
        });
        act(() => {
            result.current.onSearch("corn");
        });

        expect(result.current.currentPage).toBe(1);
    });
});
