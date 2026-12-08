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

    test("explains a wrong email or password above the form, without blaming either field", async () => {
        login.mockRejectedValue(Object.assign(new Error("Invalid email or password"), { status: 401 }));
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByText("That email and password don't match. Check them, or reset your password.")).toBeInTheDocument();
        expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "false");
        expect(login).toHaveBeenCalledWith("ama@example.test", "secret123", false);

        await user.type(screen.getByLabelText("Password"), "!");
        expect(screen.queryByText(/don't match/)).not.toBeInTheDocument();
    });

    test("passes on what the server says about a disabled account or too many tries", async () => {
        login.mockRejectedValue(Object.assign(new Error("Your account has been disabled. Contact support."), { status: 403 }));
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByText("Your account has been disabled. Contact support.")).toBeInTheDocument();
    });

    test("says when FarmBridge can't be reached", async () => {
        login.mockRejectedValue(new TypeError("Failed to fetch"));
        const user = renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByText("We couldn't reach FarmBridge. Check your connection and try again.")).toBeInTheDocument();
        expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
    });

    test("ignores spaces around the email and can keep the user signed in", async () => {
        signedInAs("BUYER");
        const user = renderLogin();
        await user.type(screen.getByLabelText("Email Address"), "  ama@example.test ");
        await user.type(screen.getByLabelText("Password"), "secret123");
        await user.click(screen.getByRole("checkbox", { name: "Keep me signed in for 30 days" }));
        await user.click(screen.getByRole("button", { name: /sign in/i }));
        await waitFor(() => expect(login).toHaveBeenCalledWith("ama@example.test", "secret123", true));
    });

    test("marks the first field with a problem and moves to it", async () => {
        const user = renderLogin();
        await user.type(screen.getByLabelText("Password"), "secret123");
        await user.click(screen.getByRole("button", { name: /sign in/i }));
        const email = screen.getByLabelText("Email Address");
        expect(email).toHaveFocus();
        expect(email).toHaveAttribute("aria-invalid", "true");
        expect(email).toHaveAccessibleDescription("Email address is required.");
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

    test("takes a buyer straight to the marketplace", async () => {
        signedInAs("BUYER");
        const user = renderLogin();
        await fillAndSubmit(user);
        await expectToLandOn("/marketplace");
        expect(screen.queryByRole("heading", { name: "Welcome back!" })).not.toBeInTheDocument();
    });

    test("keeps the button busy and Google off until the next page opens", async () => {
        signedInAs("FARMER");
        authService.getRoleSetupStatus.mockReturnValue(new Promise(() => {}));
        const user = renderLogin();
        await fillAndSubmit(user);
        await waitFor(() => expect(authService.getRoleSetupStatus).toHaveBeenCalled());
        expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled();
        expect(screen.getByRole("button", { name: /continue with google/i })).toBeDisabled();
    });

    test("returns any role to the page that sent them here", async () => {
        signedInAs("FARMER");
        const user = renderLogin("/login?redirect=%2Ffarmer%2Finventory");
        await fillAndSubmit(user);
        await expectToLandOn("/farmer/inventory");
    });

    test("sends someone already signed in on without showing the form", async () => {
        useAuth.mockReturnValue({ login, user: { id: "u1", role: "ADMIN" } });
        renderLogin();
        await expectToLandOn("/admin/dashboard");
        expect(screen.queryByRole("heading", { name: "Welcome back" })).not.toBeInTheDocument();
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

    test("explains a Google sign-in problem it has no wording for", () => {
        renderLogin("/login?error=something_new");
        expect(screen.getByText("Google sign-in failed. Please try again.")).toBeInTheDocument();
    });

    test("links to support, and not to pages that don't exist", () => {
        renderLogin();
        expect(screen.getByRole("link", { name: "Get support" })).toHaveAttribute("href", "/support");
        expect(screen.queryByRole("link", { name: /privacy/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /terms/i })).not.toBeInTheDocument();
    });

    test("signs in with Google", async () => {
        const user = renderLogin();
        await user.click(screen.getByRole("button", { name: /continue with google/i }));
        expect(authService.signInWithGoogle).toHaveBeenCalled();
    });
});
