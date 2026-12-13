/**
 * Acceptance tests for the sign-up page. Auth and the Google redirect are
 * faked; the footer is stubbed.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { takePostVerifyRedirect } from "@/lib/authRedirect";
import { authService } from "@/lib";
import agentsService from "@/lib/agentsService";
import { useAuth } from "@/context/useAuth";
import SignUp from "@/pages/SignUp";

vi.mock("@/lib", () => ({ authService: { signInWithGoogle: vi.fn() } }));
vi.mock("@/lib/agentsService", () => ({ default: { getCommissionRange: vi.fn() } }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

const register = vi.fn();

const renderSignUp = (entry = "/signup") => {
    useAuth.mockReturnValue({ register });
    render(
        <MemoryRouter initialEntries={[entry]}>
            <Routes>
                <Route path="/signup" element={<SignUp />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const createButton = () => screen.getByRole("button", { name: /create account/i });

const fillBasics = async (user, { name = "Ama Owusu", email = "ama@example.test", password = "Harvest2026" } = {}) => {
    if (name) await user.type(screen.getByLabelText("Full Name"), name);
    if (email) await user.type(screen.getByLabelText("Email Address"), email);
    if (password) await user.type(screen.getByLabelText("Password"), password);
};

const commission = () => screen.getByLabelText("Commission Rate (%)");
const setCommission = async (user, rate) => {
    await user.clear(commission());
    await user.type(commission(), rate);
};

const agree = (user) => user.click(screen.getByRole("checkbox"));

const file = (name) => new File(["x"], name, { type: "image/png" });

beforeEach(() => {
    vi.clearAllMocks();
    agentsService.getCommissionRange.mockResolvedValue({ min: 2, max: 10, suggested: 5 });
    localStorage.clear();
});

describe("SignUp page", () => {
    test("shows the form with role choices and links to log in", () => {
        renderSignUp();
        expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
        for (const role of ["Farmer", "Agent", "Buyer"]) {
            expect(screen.getByRole("radio", { name: role })).not.toBeChecked();
        }
        expect(screen.getByRole("link", { name: "Log In" })).toHaveAttribute("href", "/login");
    });

    test("asks for a role instead of disabling the buttons", async () => {
        const user = renderSignUp();
        expect(screen.getByRole("button", { name: /continue with google/i })).toBeEnabled();
        expect(createButton()).toBeEnabled();

        await user.click(screen.getByRole("button", { name: /continue with google/i }));
        expect(screen.getByRole("alert")).toHaveTextContent("Select a user type before continuing with Google.");
        expect(authService.signInWithGoogle).not.toHaveBeenCalled();

        await user.click(createButton());
        expect(screen.getByText("Please select a user type to continue.")).toBeInTheDocument();

        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        expect(screen.getByRole("radio", { name: "Buyer" })).toBeChecked();
        expect(screen.queryByText("Please select a user type to continue.")).not.toBeInTheDocument();
    });

    test("starts Google sign-up with the chosen role", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Farmer" }));
        await user.click(screen.getByRole("button", { name: /continue with google/i }));
        expect(authService.signInWithGoogle).toHaveBeenCalledWith("FARMER");
    });

    test("carries the redirect into the log-in links", () => {
        renderSignUp("/signup?redirect=%2Fcart");
        expect(screen.getByRole("link", { name: "Log In" })).toHaveAttribute(
            "href",
            "/login?redirect=%2Fcart",
        );
    });

    test("ignores a redirect that is not a local path", () => {
        renderSignUp("/signup?redirect=https%3A%2F%2Fevil.test");
        expect(screen.getByRole("link", { name: "Log In" })).toHaveAttribute("href", "/login");
    });

    test("reports every missing basic field", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await user.click(createButton());

        expect(screen.getByText("Full name is required.")).toBeInTheDocument();
        expect(screen.getByText("Email address is required.")).toBeInTheDocument();
        expect(screen.getByText("Password is required.")).toBeInTheDocument();
        expect(screen.getByText("You must agree to the terms to continue.")).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
    });

    test("rejects a malformed email and a weak password", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user, { email: "ama@", password: "short" });
        await agree(user);
        await user.click(createButton());

        expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
        expect(
            screen.getAllByText("Must be at least 8 characters long and include a number."),
        ).toHaveLength(1);
        expect(register).not.toHaveBeenCalled();
    });

    test("clears a field's error once it is edited", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await user.click(createButton());
        expect(screen.getByText("Full name is required.")).toBeInTheDocument();

        await user.type(screen.getByLabelText("Full Name"), "A");
        expect(screen.queryByText("Full name is required.")).not.toBeInTheDocument();
    });

    test("toggles password visibility", async () => {
        const user = renderSignUp();
        const password = screen.getByLabelText("Password");
        expect(password).toHaveAttribute("type", "password");
        await user.click(screen.getByRole("button", { name: "Show password" }));
        expect(password).toHaveAttribute("type", "text");
        await user.click(screen.getByRole("button", { name: "Hide password" }));
        expect(password).toHaveAttribute("type", "password");
    });

    test("registers a buyer and moves on to email verification", async () => {
        register.mockResolvedValue({});
        const user = renderSignUp("/signup?redirect=%2Fcart");
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        expect(await screen.findByRole("heading", { name: "Account created!" })).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("We sent a verification link to ama@example.test.");
        expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute(
            "href",
            "/verify-email?email=ama%40example.test&redirect=%2Fcart",
        );
        expect(takePostVerifyRedirect()).toBe("/cart");
        const payload = register.mock.calls[0][0];
        expect(payload).toBeInstanceOf(FormData);
        expect(Object.fromEntries(payload.entries())).toEqual({
            fullName: "Ama Owusu",
            email: "ama@example.test",
            password: "Harvest2026",
            role: "BUYER",
        });

        await waitFor(
            () =>
                expect(screen.getByTestId("location")).toHaveTextContent(
                    "/verify-email?email=ama%40example.test&redirect=%2Fcart",
                ),
            { timeout: 2000 },
        );
    });

    test("asks farmers for a region and three documents", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Farmer" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        expect(screen.getByText("Region is required for farmers.")).toBeInTheDocument();
        expect(screen.getByText("National ID image is required for farmers.")).toBeInTheDocument();
        expect(screen.getByText("Farm registration image is required for farmers.")).toBeInTheDocument();
        expect(screen.getByText("Business certificate image is required for farmers.")).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
    });

    test("registers a farmer with region and documents", async () => {
        register.mockResolvedValue({});
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Farmer" }));
        await fillBasics(user);
        await user.selectOptions(screen.getByLabelText("Region"), "Ashanti");
        await user.upload(screen.getByLabelText("National ID Image"), file("id.png"));
        await user.upload(screen.getByLabelText("Farm Registration Image"), file("farm.png"));
        await user.upload(screen.getByLabelText("Business Certificate Image"), file("cert.png"));
        await agree(user);
        await user.click(createButton());

        await screen.findByRole("heading", { name: "Account created!" });
        const payload = register.mock.calls[0][0];
        expect(payload.get("role")).toBe("FARMER");
        expect(payload.get("region")).toBe("Ashanti");
        expect(payload.get("nationalId").name).toBe("id.png");
        expect(payload.get("farmRegistration").name).toBe("farm.png");
        expect(payload.get("businessCertificate").name).toBe("cert.png");
    });

    test("flags a document the server would refuse as soon as it is picked", async () => {
        renderSignUp();
        const user = userEvent.setup({ applyAccept: false });
        await user.click(screen.getByRole("radio", { name: "Farmer" }));
        const heic = new File(["x"], "id.heic", { type: "image/heic" });
        await user.upload(screen.getByLabelText("National ID Image"), heic);

        expect(screen.getByRole("alert")).toHaveTextContent("Use a JPG, PNG, WEBP or PDF file.");
        expect(screen.queryByText("✓ id.heic")).not.toBeInTheDocument();
    });

    test("shows the names of uploaded farmer documents", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Farmer" }));
        await user.upload(screen.getByLabelText("National ID Image"), file("id.png"));
        await user.upload(screen.getByLabelText("Farm Registration Image"), file("farm.png"));
        await user.upload(screen.getByLabelText("Business Certificate Image"), file("cert.png"));
        expect(screen.getByText("✓ id.png")).toBeInTheDocument();
        expect(screen.getByText("✓ farm.png")).toBeInTheDocument();
        expect(screen.getByText("✓ cert.png")).toBeInTheDocument();
    });

    test("asks agents for region, commission and bio", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Agent" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        expect(screen.getByText("Region is required.")).toBeInTheDocument();
        expect(commission()).toHaveValue(5);
        expect(screen.getByText("Bio is required for agent registration.")).toBeInTheDocument();

        await setCommission(user, "11");
        await user.click(createButton());
        expect(screen.getByText("Enter a rate from 2% to 10%.")).toBeInTheDocument();

        await user.clear(commission());
        await user.click(createButton());
        expect(screen.getByText("Enter your commission rate.")).toBeInTheDocument();
    });

    test("uses the range the server allows", async () => {
        agentsService.getCommissionRange.mockResolvedValue({ min: 3, max: 8, suggested: 6 });
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Agent" }));

        expect(await screen.findByText("From 3% to 8% of your farmers' sales.")).toBeInTheDocument();
        expect(commission()).toHaveValue(6);
    });

    test("falls back to the usual range when the server can't be asked", async () => {
        agentsService.getCommissionRange.mockRejectedValue(new Error("offline"));
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Agent" }));

        expect(await screen.findByText("From 2% to 10% of your farmers' sales.")).toBeInTheDocument();
    });

    test("registers an agent with region, commission and trimmed bio", async () => {
        register.mockResolvedValue({});
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Agent" }));
        await fillBasics(user);
        await user.selectOptions(screen.getByLabelText("Assigned Region"), "Volta");
        await setCommission(user, "7.5");
        await user.type(screen.getByLabelText("Agent Bio"), "  Ten years in Ho  ");
        await agree(user);
        await user.click(createButton());

        await screen.findByRole("heading", { name: "Account created!" });
        const payload = register.mock.calls[0][0];
        expect(payload.get("role")).toBe("AGENT");
        expect(payload.get("assignedRegion")).toBe("Volta");
        expect(payload.get("commissionRate")).toBe("7.5");
        expect(payload.get("bio")).toBe("Ten years in Ho");
    });

    test("puts a taken email under the email field", async () => {
        register.mockRejectedValue(Object.assign(new Error("Email already exists"), { status: 409 }));
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        const error = await screen.findByText("An account with this email already exists. Log in instead.");
        expect(screen.getByLabelText("Email Address")).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "false");
        expect(error).toHaveAttribute("role", "alert");
        expect(createButton()).toBeEnabled();
    });

    test("shows other failures above the form until something changes", async () => {
        register.mockRejectedValue(Object.assign(new Error("Internal server error"), { status: 500 }));
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "We couldn't create your account. Please try again.",
        );
        await user.type(screen.getByLabelText("Full Name"), "h");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("goes straight in when the server has already verified the email", async () => {
        register.mockResolvedValue({ user: { role: "BUYER", isVerified: true } });
        const user = renderSignUp("/signup?redirect=%2Fcart");
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user);
        await agree(user);
        await user.click(createButton());

        expect(await screen.findByRole("status")).toHaveTextContent("Taking you in now…");
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/cart"), { timeout: 2000 });
        expect(takePostVerifyRedirect()).toBe("");
    });

    test("rejects a short name before sending", async () => {
        const user = renderSignUp();
        await user.click(screen.getByRole("radio", { name: "Buyer" }));
        await fillBasics(user, { name: "A" });
        await agree(user);
        await user.click(createButton());
        expect(screen.getByText("Enter at least 2 characters.")).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
    });

    test("toggles the mobile menu", async () => {
        const user = renderSignUp();
        const toggle = screen.getByRole("button", { name: "Toggle navigation menu" });
        const menu = document.getElementById("public-mobile-menu");
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(menu).toHaveAttribute("inert");
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(menu).not.toHaveAttribute("inert");
    });

    test("links the top bar to the Features, Pricing and Support pages", () => {
        renderSignUp();
        for (const [name, href] of [["Features", "/features"], ["Pricing", "/pricing"], ["Support", "/support"]]) {
            const links = screen.getAllByRole("link", { name });
            expect(links.map((link) => link.getAttribute("href"))).toEqual([href, href]);
        }
    });
});
