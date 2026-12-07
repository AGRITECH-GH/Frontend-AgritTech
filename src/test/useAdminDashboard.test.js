/**
 * Tests for the useAdminDashboard hook.
 */
import { renderHook, act } from "@testing-library/react";
import { useAdminDashboard } from "../hooks/useAdminDashboard";

describe("useAdminDashboard", () => {
    test("returns all users when search query is empty", () => {
        const { result } = renderHook(() => useAdminDashboard());
        // 5 mock users in total
        expect(result.current.paginatedUsers.length + (result.current.totalUsers - result.current.paginatedUsers.length))
            .toBe(result.current.totalUsers);
        expect(result.current.totalUsers).toBe(5);
    });

    test("filteredUsers respects search by name", () => {
        const { result } = renderHook(() => useAdminDashboard());

        act(() => {
            result.current.setSearchQuery("john");
        });

        expect(result.current.totalUsers).toBe(1);
        expect(result.current.paginatedUsers[0].name).toBe("John Doe");
    });

    test("filteredUsers respects search by role", () => {
        const { result } = renderHook(() => useAdminDashboard());

        act(() => {
            result.current.setSearchQuery("farmer");
        });

        // 3 users with role FARMER in mock data
        expect(result.current.totalUsers).toBe(3);
        result.current.paginatedUsers.forEach((u) => {
            expect(u.role).toBe("FARMER");
        });
    });

    test("filteredUsers respects search by email", () => {
        const { result } = renderHook(() => useAdminDashboard());

        act(() => {
            result.current.setSearchQuery("agri.gh");
        });

        expect(result.current.totalUsers).toBe(1);
        expect(result.current.paginatedUsers[0].email).toBe("grace.m@agri.gh");
    });

    test("paginatedUsers contains at most PAGE_SIZE (3) items", () => {
        const { result } = renderHook(() => useAdminDashboard());
        expect(result.current.paginatedUsers.length).toBeLessThanOrEqual(3);
    });

    test("toggleUserStatus flips active user to suspended", () => {
        const { result } = renderHook(() => useAdminDashboard());
        // John Doe (id=1) starts as 'active'
        act(() => {
            result.current.toggleUserStatus(1);
        });

        // After toggle, find the user in paginated (page 1 shows first 3 users)
        act(() => {
            result.current.setSearchQuery("john");
        });
        expect(result.current.paginatedUsers[0].status).toBe("suspended");
    });

    test("toggleUserStatus flips suspended user to active", () => {
        const { result } = renderHook(() => useAdminDashboard());
        // Robert King (id=3) starts as 'suspended'
        act(() => {
            result.current.toggleUserStatus(3);
        });

        act(() => {
            result.current.setSearchQuery("robert");
        });
        expect(result.current.paginatedUsers[0].status).toBe("active");
    });

    test("toggling the same user twice returns to original status", () => {
        const { result } = renderHook(() => useAdminDashboard());

        act(() => {
            result.current.toggleUserStatus(2); // Anne Smith: active → suspended
        });
        act(() => {
            result.current.toggleUserStatus(2); // suspended → active
        });

        act(() => {
            result.current.setSearchQuery("anne");
        });
        expect(result.current.paginatedUsers[0].status).toBe("active");
    });
});
