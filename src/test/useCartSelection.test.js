/**
 * Tests for which cart items are selected for pricing.
 */
import { renderHook, act } from "@testing-library/react";
import { useCartSelection } from "@/hooks/useCartSelection";

const item = (id) => ({ listingId: id, quantity: 1, listing: { pricePerUnit: 10 } });
const A = item("a");
const B = item("b");
const C = item("c");

const renderSelection = (items) =>
    renderHook(({ items: current }) => useCartSelection(current), { initialProps: { items } });

describe("useCartSelection", () => {
    test("selects every item initially", () => {
        const { result } = renderSelection([A, B]);

        expect(result.current.selectedItems).toEqual([A, B]);
        expect(result.current.allSelected).toBe(true);
    });

    test("toggleItem deselects and reselects one item", () => {
        const { result } = renderSelection([A, B]);

        act(() => result.current.toggleItem("b"));
        expect(result.current.selectedItems).toEqual([A]);
        expect(result.current.isSelected("b")).toBe(false);

        act(() => result.current.toggleItem("b"));
        expect(result.current.isSelected("b")).toBe(true);
    });

    test("toggleAll clears a full selection and fills an empty one", () => {
        const { result } = renderSelection([A, B]);

        act(() => result.current.toggleAll());
        expect(result.current.selectedItems).toEqual([]);

        act(() => result.current.toggleAll());
        expect(result.current.selectedItems).toEqual([A, B]);
    });

    test("keeps the user's selection when an unselected item is removed", () => {
        const { result, rerender } = renderSelection([A, B, C]);
        act(() => result.current.toggleItem("b"));

        rerender({ items: [A, C] });

        expect(result.current.selectedItems).toEqual([A, C]);
    });

    test("drops removed items from the selection", () => {
        const { result, rerender } = renderSelection([A, B, C]);
        act(() => result.current.toggleItem("c"));

        rerender({ items: [A, C] });

        expect(result.current.selectedItems).toEqual([A]);
    });

    test("selects everything again when none of the selected items remain", () => {
        const { result, rerender } = renderSelection([A, B]);
        act(() => result.current.toggleItem("b"));

        rerender({ items: [B, C] });

        expect(result.current.selectedItems).toEqual([B, C]);
    });

    test("an empty cart is not all-selected", () => {
        const { result } = renderSelection([]);

        expect(result.current.allSelected).toBe(false);
    });
});
