/**
 * Tests for choosing which page numbers a pager shows.
 */
import { getVisiblePageNumbers } from "@/lib/pagination";

describe("getVisiblePageNumbers", () => {
    test("shows the first, last, current and neighbouring pages", () => {
        expect(getVisiblePageNumbers(5, 10)).toEqual([1, 4, 5, 6, 10]);
    });

    test("does not repeat pages near the start", () => {
        expect(getVisiblePageNumbers(1, 10)).toEqual([1, 2, 10]);
    });

    test("does not go past the last page", () => {
        expect(getVisiblePageNumbers(10, 10)).toEqual([1, 9, 10]);
    });

    test("a single page shows just that page", () => {
        expect(getVisiblePageNumbers(1, 1)).toEqual([1]);
    });

    test("no pages shows nothing", () => {
        expect(getVisiblePageNumbers(1, 0)).toEqual([]);
    });
});
