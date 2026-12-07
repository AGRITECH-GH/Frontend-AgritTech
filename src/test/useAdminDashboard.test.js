/**
 * Tests for the useAdminDashboard hook.
 * The admin and listings services are faked so the hook runs its real fetch.
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { adminService, listingsService } from "@/lib";
import { useAdminDashboard } from "../hooks/useAdminDashboard";

vi.mock("@/lib", () => ({
    adminService: { getDashboardStats: vi.fn(), getAllUsers: vi.fn() },
    listingsService: { getListings: vi.fn() },
}));

const API_USERS = [
    { id: 1, fullName: "John Doe", email: "john@farm.gh", role: "FARMER", isActive: true },
    { id: 2, fullName: "Anne Smith", email: "anne@farm.gh", role: "BUYER", isActive: true },
    { id: 3, fullName: "Robert King", email: "robert@farm.gh", role: "FARMER", isActive: false },
    { id: 4, fullName: "Grace Mensah", email: "grace.m@agri.gh", role: "AGENT", isActive: true },
    { id: 5, fullName: "Kofi Asante", email: "kofi@farm.gh", role: "FARMER", isActive: true },
];

const renderLoadedHook = async () => {
    const hook = renderHook(() => useAdminDashboard());
    await waitFor(() => expect(hook.result.current.loadingStats).toBe(false));
    return hook;
};

const search = (result, query) => {
    act(() => {
        result.current.setSearchQuery(query);
    });
};

const toggle = (result, userId) => {
    act(() => {
        result.current.toggleUserStatus(userId);
    });
};

beforeEach(() => {
    adminService.getDashboardStats.mockResolvedValue({ totalUsers: 5 });
    adminService.getAllUsers.mockResolvedValue({ users: API_USERS });
    listingsService.getListings.mockResolvedValue({ listings: [] });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useAdminDashboard", () => {
    test("returns all users from the API when search query is empty", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.totalUsers).toBe(5);
    });

    test("shows no users and an error when every request fails", async () => {
        const failure = new Error("Network down");
        adminService.getDashboardStats.mockRejectedValue(failure);
        adminService.getAllUsers.mockRejectedValue(failure);
        listingsService.getListings.mockRejectedValue(failure);

        const { result } = await renderLoadedHook();

        expect(result.current.totalUsers).toBe(0);
        expect(result.current.statsError).toBe("Failed to load admin dashboard data.");
    });

    test("filteredUsers respects search by name", async () => {
        const { result } = await renderLoadedHook();

        search(result, "john");

        expect(result.current.totalUsers).toBe(1);
        expect(result.current.paginatedUsers[0].name).toBe("John Doe");
    });

    test("filteredUsers respects search by role", async () => {
        const { result } = await renderLoadedHook();

        search(result, "farmer");

        expect(result.current.totalUsers).toBe(3);
        expect(result.current.paginatedUsers.map((u) => u.role)).toEqual(["FARMER", "FARMER", "FARMER"]);
    });

    test("filteredUsers respects search by email", async () => {
        const { result } = await renderLoadedHook();

        search(result, "agri.gh");

        expect(result.current.totalUsers).toBe(1);
        expect(result.current.paginatedUsers[0].email).toBe("grace.m@agri.gh");
    });

    test("paginatedUsers contains at most PAGE_SIZE (3) items", async () => {
        const { result } = await renderLoadedHook();

        expect(result.current.paginatedUsers).toHaveLength(3);
        expect(result.current.totalPages).toBe(2);
    });

    test("toggleUserStatus flips active user to suspended", async () => {
        const { result } = await renderLoadedHook();

        toggle(result, 1);

        search(result, "john");
        expect(result.current.paginatedUsers[0].status).toBe("suspended");
    });

    test("toggleUserStatus flips suspended user to active", async () => {
        const { result } = await renderLoadedHook();

        toggle(result, 3);

        search(result, "robert");
        expect(result.current.paginatedUsers[0].status).toBe("active");
    });

    test("toggling the same user twice returns to original status", async () => {
        const { result } = await renderLoadedHook();

        toggle(result, 2);
        toggle(result, 2);

        search(result, "anne");
        expect(result.current.paginatedUsers[0].status).toBe("active");
    });
});
