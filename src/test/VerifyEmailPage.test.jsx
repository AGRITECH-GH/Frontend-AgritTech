/**
 * The verify-email page: where people land after verifying, and the links
 * that carry a sign-up redirect along.
 */
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { rememberPostVerifyRedirect } from "@/lib/authRedirect";
import VerifyEmail from "@/pages/VerifyEmail";

vi.mock("@/lib", () => ({ authService: { resendVerificationEmail: vi.fn() } }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderVerify = (entry, user = { role: "BUYER" }) => {
    useAuth.mockReturnValue({ verifyEmail: vi.fn().mockResolvedValue({ user }) });
    render(
        <MemoryRouter initialEntries={[entry]}>
            <Routes>
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
};

const landsOn = (path) =>
    waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(path), { timeout: 2500 });

beforeEach(() => localStorage.clear());

describe("VerifyEmail page", () => {
    test("returns a buyer to the page they signed up from", async () => {
        rememberPostVerifyRedirect("/cart");
        renderVerify("/verify-email?token=abc");
        await landsOn("/cart");
        expect(localStorage.getItem("fb_after_verify")).toBeNull();
    });

    test("sends a buyer with nothing remembered to the marketplace", async () => {
        renderVerify("/verify-email?token=abc");
        await landsOn("/marketplace");
    });

    test("sends a farmer to their dashboard even when a redirect was remembered", async () => {
        rememberPostVerifyRedirect("/cart");
        renderVerify("/verify-email?token=abc", { role: "FARMER" });
        await landsOn("/farmer/dashboard");
    });

    test("keeps the redirect on the log-in and sign-up links", () => {
        renderVerify("/verify-email?email=ama%40example.test&redirect=%2Fcart");
        expect(screen.getByText("ama@example.test")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /continue to sign in/i })).toHaveAttribute(
            "href",
            "/login?redirect=%2Fcart",
        );
        expect(screen.getByRole("link", { name: /sign up again/i })).toHaveAttribute(
            "href",
            "/signup?redirect=%2Fcart",
        );
    });
});
