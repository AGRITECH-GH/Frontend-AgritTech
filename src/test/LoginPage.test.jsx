/**
 * Acceptance tests for the Login page. Auth and the auth service are faked;
 * a probe shows where the page sends the user.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { authService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import Login from "@/pages/Login";

vi.mock("@/lib", () => ({
    authService: {
        signInWithGoogle: vi.fn(),
        getRoleSetupStatus: vi.fn(),
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const login = vi.fn();

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderLogin = (path = "/login") => {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Login />
            <LocationProbe />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const fillAndSubmit = async (user, email = "ama@example.test", password = "secret123") => {
    if (email) await user.type(screen.getByLabelText("Email Address"), email);
    if (password) await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: /sign in/i }));
};

const signedInAs = (role) => login.mockResolvedValue({ user: { id: "u1", role }, accessToken: "tok" });

const expectToLandOn = (path) =>
    waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(path), { timeout: 2000 });

beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ login });
    authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: true });
});

describe("Login page", () => {
    test("shows the form with its links", () => {
        renderLogin();
        expect(screen.getByRole("heading", { level: 1, name: "Welcome back" })).toBeInTheDocument();
        expect(screen.getByLabelText("Email Address")).toHaveAttribute("autocomplete", "email");
        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
        expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password");
        expect(screen.getByRole("link", { name: "Sign Up" })).toHaveAttribute("href", "/signup");
    });

    test("carries a safe redirect over to sign-up", () => {
        renderLogin("/login?redirect=%2Fcheckout");
        expect(screen.getByRole("link", { name: "Sign Up" })).toHaveAttribute("href", "/signup?redirect=%2Fcheckout");
    });

    test("needs an email and a password", async () => {
        const user = renderLogin();
        await user.click(screen.getByRole("button", { name: /sign in/i }));
        expect(screen.getByText("Email address is required.")).toBeInTheDocument();
        expect(screen.getByText("Password is required.")).toBeInTheDocument();
        expect(login).not.toHaveBeenCalled();
    });

    test("needs a valid email, and the error clears when the email changes", async () => {
        const user = renderLogin();
        await fillAndSubmit(user, "ama@", "secret123");
        expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
        await user.type(screen.getByLabelText("Email Address"), "example.test");
        expect(screen.queryByText("Enter a valid email address.")).not.toBeInTheDocument();
    });

    test("shows why signing in failed", async () => {
        login.mockRejectedValue(Object.assign(new Error("Invalid email or password"), { status: 401 }));
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
        expect(login).toHaveBeenCalledWith("ama@example.test", "secret123");
    });

    test("says it is signing in while waiting", async () => {
        login.mockReturnValue(new Promise(() => {}));
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled();
    });

    test("can show the password", async () => {
        const user = renderLogin();
        await user.click(screen.getByRole("button", { name: "Show password" }));
        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
        await user.click(screen.getByRole("button", { name: "Hide password" }));
        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    });

    test("welcomes a buyer and takes them to the marketplace", async () => {
        signedInAs("BUYER");
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByRole("heading", { name: "Welcome back!" })).toBeInTheDocument();
        await expectToLandOn("/marketplace");
    });

    test("returns a buyer to the page that sent them here", async () => {
        signedInAs("BUYER");
        const user = renderLogin("/login?redirect=%2Fcheckout");
        await fillAndSubmit(user);
        await expectToLandOn("/checkout");
    });

    test("ignores a redirect to another site", async () => {
        signedInAs("BUYER");
        const user = renderLogin("/login?redirect=%2F%2Fevil.test");
        await fillAndSubmit(user);
        await expectToLandOn("/marketplace");
    });

    test("takes an admin to the admin dashboard", async () => {
        signedInAs("ADMIN");
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/admin/dashboard");
    });

    test("takes farmers and agents to their dashboards once set up", async () => {
        signedInAs("FARMER");
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/farmer/dashboard");
    });

    test("takes an agent to the agent dashboard", async () => {
        signedInAs("AGENT");
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/agent/dashboard");
    });

    test("sends a farmer who hasn't finished setting up to role setup", async () => {
        signedInAs("FARMER");
        authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: false });
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/complete-role-setup");
    });

    test("still reaches the dashboard when the setup check fails", async () => {
        signedInAs("FARMER");
        authService.getRoleSetupStatus.mockRejectedValue(new Error("offline"));
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/farmer/dashboard");
    });

    test("explains Google sign-in problems from the address", () => {
        renderLogin("/login?error=oauth_email_conflict");
        expect(screen.getByText(/already registered with password login/)).toBeInTheDocument();
    });

    test("explains a failed Google sign-in", () => {
        renderLogin("/login?error=google_failed");
        expect(screen.getByText("Google sign-in failed. Please try again.")).toBeInTheDocument();
    });

    test("signs in with Google", async () => {
        const user = renderLogin();
        await user.click(screen.getByRole("button", { name: /continue with google/i }));
        expect(authService.signInWithGoogle).toHaveBeenCalled();
    });
});
