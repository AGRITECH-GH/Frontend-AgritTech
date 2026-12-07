/**
 * Tests for the useMyFarmers hook.
 * The agents service is faked so the hook runs its real fetch and normalisation.
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { agentsService } from "@/lib";
import { useMyFarmers } from "../hooks/useMyFarmers";

vi.mock("@/lib", () => ({
    agentsService: { getMyFarmers: vi.fn() },
}));

const API_FARMERS = [
    { id: "f1", fullName: "Kojo Mensah", region: "Volta", status: "VERIFIED", email: "kojo@farm.gh", phoneNumber: "0241234567", totalCommission: 12.5 },
    { id: "f2", fullName: "Ama Owusu", region: "Ashanti", status: "unknown-status", email: "ama@farm.gh", phoneNumber: "0207654321" },
];

const renderLoadedHook = async () => {
    const hook = renderHook(() => useMyFarmers());
    await waitFor(() => expect(hook.result.current.loadingFarmers).toBe(false));
    return hook;
};

beforeEach(() => {
    agentsService.getMyFarmers.mockResolvedValue({ farmers: API_FARMERS });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useMyFarmers", () => {
    test("loads and normalises the agent's farmers", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.totalFarmers).toBe(2);
        expect(result.current.farmers[0]).toMatchObject({
            id: "f1",
            name: "Kojo Mensah",
            location: "Volta",
            status: "verified",
            totalCommission: "₵12.50",
        });
    });

    test("treats an unknown status as pending", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.farmers[1].status).toBe("pending");
    });

    test("filters farmers by phone number", async () => {
        const { result } = await renderLoadedHook();

        act(() => {
            result.current.setSearchQuery("0207");
        });

        expect(result.current.farmers.map((f) => f.name)).toEqual(["Ama Owusu"]);
        expect(result.current.totalFarmers).toBe(2);
    });

    test("shows no farmers and an error when the API fails", async () => {
        agentsService.getMyFarmers.mockRejectedValue(new Error("Network down"));

        const { result } = await renderLoadedHook();

        expect(result.current.farmers).toEqual([]);
        expect(result.current.farmersLoadError).toBe("Network down");
    });
});
