/**
 * Tests for useInventory's write operations.
 */
import { renderHook, waitFor } from "@testing-library/react";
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
