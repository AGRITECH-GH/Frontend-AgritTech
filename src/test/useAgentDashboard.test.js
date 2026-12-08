/**
 * Tests for the useAgentDashboard hook.
 * The agents service is faked so the hook loads farmers through its real fetch.
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { agentsService } from "@/lib";
import { useAgentDashboard } from "../hooks/useAgentDashboard";

vi.mock("@/lib", () => ({
    agentsService: { getMyFarmers: vi.fn(), registerFarmer: vi.fn() },
}));

const API_FARMERS = [
    { id: 1, fullName: "Amara Okafor", region: "Volta", status: "verified" },
    { id: 2, fullName: "John Dlamini", region: "Ashanti", status: "verified" },
    { id: 3, fullName: "Fatima Bello", region: "Northern", status: "processing" },
    { id: 4, fullName: "Kwame Asante", region: "Accra Region", status: "verified" },
    { id: 5, fullName: "Lindiwe Dube", region: "Oti", status: "pending" },
];

const renderLoadedHook = async () => {
    const hook = renderHook(() => useAgentDashboard());
    await waitFor(() => expect(hook.result.current.loadingFarmers).toBe(false));
    return hook;
};

const search = (result, query) => {
    act(() => {
        result.current.setSearchQuery(query);
    });
};

beforeEach(() => {
    agentsService.getMyFarmers.mockResolvedValue({ farmers: API_FARMERS });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useAgentDashboard", () => {
    test("returns all farmers from the API when search is empty", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.farmers).toHaveLength(5);
    });

    test("shows no farmers when the agent has none", async () => {
        agentsService.getMyFarmers.mockResolvedValue({ farmers: [] });

        const { result } = await renderLoadedHook();

        expect(result.current.farmers).toEqual([]);
    });

    test("shows no farmers and an error when the API fails", async () => {
        agentsService.getMyFarmers.mockRejectedValue(new Error("Network down"));

        const { result } = await renderLoadedHook();

        expect(result.current.farmers).toEqual([]);
        expect(result.current.farmersLoadError).toBe("Network down");
    });

    test("filters farmers by name (case-insensitive)", async () => {
        const { result } = await renderLoadedHook();

        search(result, "amara");

        expect(result.current.farmers.map((f) => f.name)).toEqual(["Amara Okafor"]);
    });

    test("filters farmers by status", async () => {
        const { result } = await renderLoadedHook();

        search(result, "verified");

        expect(result.current.farmers.map((f) => f.status)).toEqual(["verified", "verified", "verified"]);
    });

    test("filters farmers by location", async () => {
        const { result } = await renderLoadedHook();

        search(result, "accra");

        expect(result.current.farmers.map((f) => f.location)).toEqual(["Accra Region"]);
    });

    test("clearing search returns all farmers", async () => {
        const { result } = await renderLoadedHook();

        search(result, "amara");
        search(result, "");

        expect(result.current.farmers).toHaveLength(5);
    });

    test("Registered Farmers stat shows the real farmer count", async () => {
        const { result } = await renderLoadedHook();

        const farmersStat = result.current.stats.find((s) => s.id === "farmers");
        expect(farmersStat.value).toBe("5");
    });

    test("commission and payout stats are marked unavailable", async () => {
        const { result } = await renderLoadedHook();

        const unavailable = result.current.stats.filter((s) => s.id !== "farmers");
        expect(unavailable.map((s) => [s.value, s.trend])).toEqual([
            ["—", "Not available yet"],
            ["—", "Not available yet"],
        ]);
    });
});
