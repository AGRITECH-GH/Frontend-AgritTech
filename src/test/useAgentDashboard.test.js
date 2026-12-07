/**
 * Tests for the useAgentDashboard hook.
 */
import { renderHook, act } from "@testing-library/react";
import { useAgentDashboard } from "../hooks/useAgentDashboard";

describe("useAgentDashboard", () => {
    test("returns all 5 farmers when search is empty", () => {
        const { result } = renderHook(() => useAgentDashboard());
        expect(result.current.farmers).toHaveLength(5);
    });

    test("filters farmers by name (case-insensitive)", () => {
        const { result } = renderHook(() => useAgentDashboard());

        act(() => {
            result.current.setSearchQuery("amara");
        });

        expect(result.current.farmers).toHaveLength(1);
        expect(result.current.farmers[0].name).toBe("Amara Okafor");
    });

    test("filters farmers by status", () => {
        const { result } = renderHook(() => useAgentDashboard());

        act(() => {
            result.current.setSearchQuery("verified");
        });

        // 3 farmers with status 'verified' in mock data
        expect(result.current.farmers).toHaveLength(3);
        result.current.farmers.forEach((f) => {
            expect(f.status).toBe("verified");
        });
    });

    test("filters farmers by location", () => {
        const { result } = renderHook(() => useAgentDashboard());

        act(() => {
            result.current.setSearchQuery("accra");
        });

        expect(result.current.farmers).toHaveLength(1);
        expect(result.current.farmers[0].location).toBe("Accra Region");
    });

    test("clearing search returns all farmers", () => {
        const { result } = renderHook(() => useAgentDashboard());

        act(() => {
            result.current.setSearchQuery("amara");
        });
        act(() => {
            result.current.setSearchQuery("");
        });

        expect(result.current.farmers).toHaveLength(5);
    });

    test("returns correct agent identity", () => {
        const { result } = renderHook(() => useAgentDashboard());
        expect(result.current.agent.name).toBe("Samuel K. Mensah");
        expect(result.current.agent.role).toBe("Regional Agent");
    });

    test("returns 4 commission tiers", () => {
        const { result } = renderHook(() => useAgentDashboard());
        expect(result.current.commissionTiers).toHaveLength(4);
    });
});
