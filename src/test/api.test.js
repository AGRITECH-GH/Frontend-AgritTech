/**
 * Tests for apiFetch: response parsing, error types and the 401 refresh flow.
 * fetch is replaced with a fake so no network is used.
 */
import api, { ApiError } from "@/lib/api";
import { getAccessToken, setAccessToken } from "@/lib/tokenStore";

const jsonResponse = (status, body) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const textResponse = (status, text) => new Response(text, { status });

const fetchReturns = (...responses) => {
    responses.forEach((r) => {
        if (r instanceof Error) globalThis.fetch.mockRejectedValueOnce(r);
        else globalThis.fetch.mockResolvedValueOnce(r);
    });
};

const captureError = async (promise) => {
    try {
        await promise;
    } catch (error) {
        return error;
    }
    throw new Error("Expected the promise to reject");
};

let unauthorizedEvents;
const countUnauthorized = () => unauthorizedEvents++;

beforeEach(() => {
    globalThis.fetch = vi.fn();
    setAccessToken("valid-token");
    unauthorizedEvents = 0;
    window.addEventListener("auth:unauthorized", countUnauthorized);
});

afterEach(() => {
    window.removeEventListener("auth:unauthorized", countUnauthorized);
    vi.restoreAllMocks();
});

describe("apiFetch response parsing", () => {
    test("returns the parsed JSON body of a successful response", async () => {
        fetchReturns(jsonResponse(200, { listings: [1, 2] }));

        const result = await api.apiFetch("/api/listings");

        expect(result).toEqual({ listings: [1, 2] });
    });

    test("returns an empty object for a successful response with no body", async () => {
        fetchReturns(new Response(null, { status: 204 }));

        const result = await api.apiFetch("/api/cart", { method: "DELETE" });

        expect(result).toEqual({});
    });

    test("rejects a successful response whose body is not JSON", async () => {
        fetchReturns(textResponse(200, "<!doctype html><html></html>"));

        const error = await captureError(api.apiFetch("/api/listings"));

        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(200);
        expect(error.message).toBe("Unexpected response from the server.");
    });

    test("rejects an error response with an ApiError carrying status, message and body", async () => {
        fetchReturns(jsonResponse(422, { message: "Price is required" }));

        const error = await captureError(api.apiFetch("/api/listings", { method: "POST" }));

        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(422);
        expect(error.message).toBe("Price is required");
        expect(error.data).toEqual({ message: "Price is required" });
    });

    test("rejects a non-JSON error response with a generic message", async () => {
        fetchReturns(textResponse(502, "Bad Gateway"));

        const error = await captureError(api.apiFetch("/api/listings"));

        expect(error.status).toBe(502);
        expect(error.message).toBe("API request failed");
    });
});

describe("apiFetch 401 refresh flow", () => {
    test("retries the request with the new token after a successful refresh", async () => {
        fetchReturns(
            jsonResponse(401, {}),
            jsonResponse(200, { accessToken: "fresh-token" }),
            jsonResponse(200, { orders: [] }),
        );

        const result = await api.apiFetch("/api/orders");

        expect(result).toEqual({ orders: [] });
        expect(getAccessToken()).toBe("fresh-token");
    });

    test("ends the session when the refresh is rejected", async () => {
        fetchReturns(jsonResponse(401, {}), jsonResponse(401, {}));

        const error = await captureError(api.apiFetch("/api/orders"));

        expect(error.message).toBe("Session expired. Please log in again.");
        expect(getAccessToken()).toBeNull();
        expect(unauthorizedEvents).toBe(1);
    });

    test("keeps the session when the refresh fails because of the network", async () => {
        fetchReturns(jsonResponse(401, {}), new TypeError("Failed to fetch"));

        const error = await captureError(api.apiFetch("/api/orders"));

        expect(error).toBeInstanceOf(TypeError);
        expect(getAccessToken()).toBe("valid-token");
        expect(unauthorizedEvents).toBe(0);
    });
});
