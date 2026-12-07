import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, expect, test, vi, beforeEach } from "vitest";
import { useAgentRequests } from "@/hooks/useAgentRequests";
import { agentsService } from "@/lib";

vi.mock("@/lib", () => ({
  agentsService: {
    getAgentRequests: vi.fn(),
    handleAgentRequest: vi.fn(),
  },
}));

describe("useAgentRequests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("loads and normalizes requests", async () => {
    agentsService.getAgentRequests.mockResolvedValue({
      requests: [
        {
          id: "req-1",
          status: "PENDING",
          createdAt: "2026-01-01T10:00:00.000Z",
          farmer: {
            fullName: "Kojo Farmer",
            email: "kojo@example.com",
            region: "Volta",
          },
        },
      ],
    });

    const { result } = renderHook(() => useAgentRequests());

    await act(async () => {
      await result.current.refreshRequests();
    });

    await waitFor(() => {
      expect(result.current.requests).toHaveLength(1);
    });

    expect(result.current.requests[0].status).toBe("pending");
    expect(result.current.pendingRequestsCount).toBe(1);
  });

  test("acceptRequest updates local status", async () => {
    agentsService.getAgentRequests.mockResolvedValue({
      requests: [
        {
          id: "req-3",
          status: "PENDING",
          farmer: { fullName: "Amina", email: "amina@example.com", region: "Oti" },
        },
      ],
    });
    agentsService.handleAgentRequest.mockResolvedValue({
      message: "Request accepted",
    });

    const { result } = renderHook(() => useAgentRequests());

    await act(async () => {
      await result.current.refreshRequests();
    });

    await act(async () => {
      await result.current.acceptRequest("req-3");
    });

    expect(result.current.requests[0].status).toBe("accepted");
  });
});
