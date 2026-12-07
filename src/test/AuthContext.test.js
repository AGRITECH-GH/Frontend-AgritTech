/**
 * Tests for AuthProvider's session restore on page load.
 * authService is faked; the session hint lives in localStorage.
 */
import { createElement } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { authService } from "@/lib";
import { ApiError } from "@/lib/api";
import { AuthProvider } from "@/context/AuthContext";
import { useAuth } from "@/context/useAuth";

vi.mock("@/lib", () => ({
    authService: { refreshToken: vi.fn(), getMe: vi.fn() },
    cartService: { addItemToCart: vi.fn() },
    getGuestCart: vi.fn(() => ({ items: [] })),
    clearGuestCart: vi.fn(),
}));

const SESSION_HINT = "fb_has_session";

const renderRestoredAuth = async () => {
    const wrapper = ({ children }) => createElement(AuthProvider, null, children);
    const hook = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    return hook;
};

beforeEach(() => {
    localStorage.setItem(SESSION_HINT, "1");
    vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
});

describe("AuthProvider session restore", () => {
    test("restores the user when the refresh cookie is valid", async () => {
        authService.refreshToken.mockResolvedValue({ accessToken: "token" });
        authService.getMe.mockResolvedValue({ user: { id: "u1", fullName: "Ama" } });

        const { result } = await renderRestoredAuth();

        expect(result.current.user).toMatchObject({ id: "u1", fullName: "Ama" });
    });

    test("forgets the session when the server rejects the refresh cookie", async () => {
        authService.refreshToken.mockRejectedValue(new ApiError("Unauthorized", 401));

        const { result } = await renderRestoredAuth();

        expect(result.current.user).toBeNull();
        expect(localStorage.getItem(SESSION_HINT)).toBeNull();
    });

    test("keeps the session hint when the refresh fails because of the network", async () => {
        authService.refreshToken.mockRejectedValue(new TypeError("Failed to fetch"));

        const { result } = await renderRestoredAuth();

        expect(result.current.user).toBeNull();
        expect(localStorage.getItem(SESSION_HINT)).toBe("1");
    });
});
