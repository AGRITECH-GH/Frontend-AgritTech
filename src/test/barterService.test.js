import api from "@/lib/api";
import barterService from "@/lib/barterService";

vi.mock("@/lib/api", () => ({ default: { apiFetch: vi.fn() } }));

describe("getBarterRequests", () => {
    beforeEach(() => vi.clearAllMocks());

    test("joins every page the server sends", async () => {
        api.apiFetch.mockImplementation(async (url) => {
            const page = Number(new URLSearchParams(url.split("?")[1]).get("page"));
            return { barterRequests: [{ id: `b${page}` }], pagination: { totalPages: 3 } };
        });

        const result = await barterService.getBarterRequests({ status: "pending" });

        expect(result.barterRequests.map(({ id }) => id)).toEqual(["b1", "b2", "b3"]);
        expect(api.apiFetch).toHaveBeenCalledWith("/api/barter?status=PENDING&page=2&limit=100", { method: "GET" });
    });

    test("asks once when there is one page or the reply has no pagination", async () => {
        api.apiFetch.mockResolvedValue({ barterRequests: [{ id: "b1" }] });

        expect((await barterService.getBarterRequests()).barterRequests).toHaveLength(1);
        expect(api.apiFetch).toHaveBeenCalledTimes(1);
    });
});
