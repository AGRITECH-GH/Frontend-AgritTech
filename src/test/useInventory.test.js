/**
 * Tests for useInventory's write operations.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { useInventory } from "@/hooks/useInventory";

vi.mock("@/lib", () => ({
    listingsService: { getListings: vi.fn(), uploadListingImages: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const anyImage = () => new File(["x"], "photo.jpg", { type: "image/jpeg" });

const renderLoadedHook = async () => {
    const hook = renderHook(() => useInventory());
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    return hook;
};

beforeEach(() => {
    useAuth.mockReturnValue({ user: { id: "farmer-1" } });
    listingsService.getListings.mockResolvedValue({ listings: [] });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useInventory uploadProductImages", () => {
    test("rejects when the upload fails", async () => {
        listingsService.uploadListingImages.mockRejectedValue(new Error("Too large"));
        const { result } = await renderLoadedHook();

        await expect(result.current.uploadProductImages("p1", [anyImage()])).rejects.toThrow("Too large");
    });

    test("rejects when no files are given", async () => {
        const { result } = await renderLoadedHook();

        await expect(result.current.uploadProductImages("p1", [])).rejects.toThrow("No files selected.");
    });

    test("resolves with the uploaded images", async () => {
        listingsService.uploadListingImages.mockResolvedValue({ images: ["a.jpg"] });
        const { result } = await renderLoadedHook();

        await expect(result.current.uploadProductImages("p1", [anyImage()])).resolves.toEqual(["a.jpg"]);
    });
});

describe("useInventory stats", () => {
    const listing = (id, overrides) => ({
        id,
        title: id,
        ownerId: "farmer-1",
        status: "ACTIVE",
        quantity: 100,
        quantityAvailable: 50,
        pricePerUnit: 2,
        ...overrides,
    });

    test("counts low, out-of-stock and draft products from the farmer's listings", async () => {
        listingsService.getListings.mockResolvedValue({
            listings: [
                listing("in-stock-1"),
                listing("low-1", { quantityAvailable: 10 }),
                listing("empty-1", { quantityAvailable: 0 }),
                listing("empty-2", { quantityAvailable: 0 }),
                listing("draft-1", { status: "PAUSED" }),
            ],
        });

        const { result } = await renderLoadedHook();

        expect(result.current.stats).toMatchObject({
            totalItems: 5,
            lowStockCount: 1,
            outOfStockCount: 2,
            draftCount: 1,
            totalValue: "220.00",
        });
    });
});

describe("useInventory search", () => {
    test("filters by name, SKU or category, ignoring case", async () => {
        listingsService.getListings.mockResolvedValue({
            listings: [
                { id: "maize-0001", title: "Maize", ownerId: "farmer-1", category: { name: "Grains" } },
                { id: "eggs-00001", title: "Eggs", ownerId: "farmer-1", category: { name: "Poultry" } },
            ],
        });
        const { result } = await renderLoadedHook();
        const namesFor = async (query) => {
            await act(() => result.current.searchProducts(query));
            return result.current.filteredProducts.map((p) => p.name);
        };

        expect(await namesFor("EGG")).toEqual(["Eggs"]);
        expect(await namesFor("maize-00")).toEqual(["Maize"]);
        expect(await namesFor("grain")).toEqual(["Maize"]);
        expect(await namesFor("  ")).toEqual(["Maize", "Eggs"]);
    });
});
