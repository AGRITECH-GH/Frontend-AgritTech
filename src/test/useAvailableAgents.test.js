import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, expect, test, vi, beforeEach } from "vitest";
import { useAvailableAgents } from "@/hooks/useAvailableAgents";
import { agentsService } from "@/lib";

vi.mock("@/lib", () => ({
  agentsService: {
    getAllAgents: vi.fn(),
    requestAgent: vi.fn(),
  },
}));

describe("useAvailableAgents", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("loads and normalizes agent list", async () => {
    agentsService.getAllAgents.mockResolvedValue({
      agents: [
        {
          id: "agent-1",
          assignedRegion: "Ashanti",
          commissionRate: 4.5,
          ratingAvg: 4.2,
          totalOrdersHandled: 8,
          user: {
            fullName: "Samuel Mensah",
            email: "samuel@example.com",
          },
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        limit: 6,
        totalPages: 1,
      },
    });

    const { result } = renderHook(() => useAvailableAgents());

    await act(async () => {
      await result.current.refreshAgents();
    });

    await waitFor(() => {
      expect(result.current.agents).toHaveLength(1);
    });

    expect(result.current.agents[0].fullName).toBe("Samuel Mensah");
    expect(result.current.pagination.totalPages).toBe(1);
  });

  test("sends request and marks button as requested", async () => {
    agentsService.getAllAgents.mockResolvedValue({ agents: [] });
    agentsService.requestAgent.mockResolvedValue({ message: "Agent request sent" });

    const { result } = renderHook(() => useAvailableAgents());

    let response;
    await act(async () => {
      response = await result.current.requestAgent("agent-17");
    });

    expect(response.success).toBe(true);
    expect(result.current.requestedAgentIds.has("agent-17")).toBe(true);
  });
});
