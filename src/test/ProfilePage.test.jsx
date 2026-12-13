/**
 * Acceptance tests for the Profile (account settings) page.
 * authService, auth and the agent list are faked; the agent modal is stubbed.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { authService } from "@/lib";
import agentsService from "@/lib/agentsService";
import { useAuth } from "@/context/useAuth";
import Profile from "@/pages/Profile";

vi.mock("@/lib", () => ({
    authService: {
        editProfile: vi.fn(),
        changePassword: vi.fn(),
        requestEmailChange: vi.fn(),
        deleteAccount: vi.fn(),
        uploadProfilePhoto: vi.fn(),
        deleteProfilePhoto: vi.fn(),
        resendVerificationEmail: vi.fn(),
        resubmitKYC: vi.fn(),
    },
}));
vi.mock("@/lib/agentsService", () => ({
    default: { getCommissionRange: vi.fn(), getMyCommission: vi.fn(), updateCommissionRate: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/hooks/useAvailableAgents", () => ({
    useAvailableAgents: () => ({
        agents: [],
        loadingAgents: false,
        agentsLoadError: "",
        selectedRegion: "",
        setSelectedRegion: vi.fn(),
        page: 1,
        setPage: vi.fn(),
        pagination: { totalPages: 1 },
        requestingAgentId: null,
        requestedAgentIds: [],
        requestAgent: vi.fn(),
    }),
}));
vi.mock("@/components/agent/RequestAgentModal", () => ({
    default: ({ isOpen }) => (isOpen ? <p>Agent picker open</p> : null),
}));

const FARMER = {
    id: "u1",
    role: "FARMER",
    fullName: "Ama Mensah",
    email: "ama@example.test",
    phoneNumber: "0240000000",
    region: "Ashanti",
    isVerified: true,
    kycStatus: "APPROVED",
};

let updateUser;
let logout;

const renderProfile = (user = FARMER, { history = ["/previous", "/profile"] } = {}) => {
    updateUser = vi.fn();
    logout = vi.fn().mockResolvedValue();
    useAuth.mockReturnValue({ user, updateUser, logout });
    return render(
        <MemoryRouter initialEntries={history} initialIndex={history.length - 1}>
            <Routes>
                <Route path="/previous" element={<p>Previous page</p>} />
                <Route path="/" element={<p>Home page</p>} />
                <Route path="/farmer/dashboard" element={<p>Farmer dashboard</p>} />
                <Route path="/marketplace" element={<p>Marketplace</p>} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </MemoryRouter>,
    );
};

const formWithHeading = (name) => screen.getByRole("heading", { name }).closest("form");
const image = (name, type = "image/jpeg") => new File(["img"], name, { type });
const photoInput = (container) => container.querySelector('input[type="file"][accept^="image/png"]');

beforeEach(() => {
    agentsService.getCommissionRange.mockResolvedValue({ min: 2, max: 10, suggested: 5 });
    agentsService.getMyCommission.mockResolvedValue({ commissionRate: "5" });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("Profile page: header and navigation", () => {
    test("names the signed-in role", () => {
        renderProfile();

        expect(screen.getByText("Signed in as Farmer")).toBeInTheDocument();
    });

    test("the close button goes back to the previous page", async () => {
        renderProfile();

        await userEvent.click(screen.getByRole("button", { name: "Go back" }));

        expect(screen.getByText("Previous page")).toBeInTheDocument();
    });

    test("opened directly, the close button goes to the user's home instead of leaving the app", async () => {
        renderProfile({ ...FARMER, role: "BUYER" }, { history: ["/profile"] });

        await userEvent.click(screen.getByRole("button", { name: "Go back" }));

        expect(screen.getByText("Marketplace")).toBeInTheDocument();
    });
});

describe("Profile page: email verification", () => {
    test("a verified email has no resend button", () => {
        renderProfile();

        expect(screen.getByText("Verified")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Send verification link" })).not.toBeInTheDocument();
    });

    test("an unverified email can resend the link", async () => {
        authService.resendVerificationEmail.mockResolvedValue({});
        renderProfile({ ...FARMER, isVerified: false });

        await userEvent.click(screen.getByRole("button", { name: "Send verification link" }));

        expect(authService.resendVerificationEmail).toHaveBeenCalledWith("ama@example.test");
        expect(await screen.findByText("Verification link sent. Please check your inbox.")).toBeInTheDocument();
    });

    test("shows why resending failed", async () => {
        authService.resendVerificationEmail.mockRejectedValue(new Error("Too many requests"));
        renderProfile({ ...FARMER, isVerified: false });

        await userEvent.click(screen.getByRole("button", { name: "Send verification link" }));

        expect(await screen.findByText("Too many requests")).toBeInTheDocument();
    });
});

describe("Profile page: KYC", () => {
    test("agents have no KYC or agent-support sections", () => {
        renderProfile({ ...FARMER, role: "AGENT" });

        expect(screen.queryByText("KYC Verification")).not.toBeInTheDocument();
        expect(screen.queryByText("Agent support")).not.toBeInTheDocument();
    });

    test.each([
        ["APPROVED", "Approved"],
        ["PENDING", "Pending review"],
        ["REJECTED", "Rejected"],
        [undefined, "Not submitted"],
    ])("KYC status %s reads %s", (kycStatus, label) => {
        renderProfile({ ...FARMER, kycStatus });

        expect(screen.getByText("KYC Verification").parentElement).toHaveTextContent(`Status: ${label}`);
    });

    test("pending documents show a review note and no form", () => {
        renderProfile({ ...FARMER, kycStatus: "PENDING" });

        expect(screen.getByText(/under review/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Resubmit KYC" })).not.toBeInTheDocument();
    });

    test("rejected documents show the reason and can be resubmitted once all three are chosen", async () => {
        authService.resubmitKYC.mockResolvedValue({ user: { kycStatus: "PENDING" } });
        const { container } = renderProfile({ ...FARMER, kycStatus: "REJECTED", kycRejectReason: "Blurry ID" });
        expect(screen.getByText("Reason: Blurry ID")).toBeInTheDocument();
        const submit = screen.getByRole("button", { name: "Resubmit KYC" });
        const [nationalId, farmRegistration, businessCertificate] = container.querySelectorAll(
            'input[type="file"][accept="image/*,.pdf"]',
        );

        await userEvent.upload(nationalId, image("id.jpg"));
        await userEvent.upload(farmRegistration, image("farm.jpg"));
        expect(submit).toBeDisabled();
        await userEvent.upload(businessCertificate, image("cert.jpg"));
        await userEvent.click(submit);

        const payload = authService.resubmitKYC.mock.calls[0][0];
        expect(payload.get("nationalId").name).toBe("id.jpg");
        expect(payload.get("farmRegistration").name).toBe("farm.jpg");
        expect(payload.get("businessCertificate").name).toBe("cert.jpg");
        expect(await screen.findByText("KYC documents resubmitted successfully.")).toBeInTheDocument();
        expect(updateUser).toHaveBeenCalledWith({ kycStatus: "PENDING" });
    });
});

describe("Profile page: agent support", () => {
    test("a farmer without an agent can open the agent picker", async () => {
        renderProfile();

        await userEvent.click(screen.getByRole("button", { name: "Request an agent" }));

        expect(screen.getByText("Agent picker open")).toBeInTheDocument();
    });

    test("a farmer with an agent cannot request another", () => {
        renderProfile({ ...FARMER, agentId: "agent-9" });

        expect(screen.getByRole("button", { name: "Agent already assigned" })).toBeDisabled();
    });
});

describe("Profile page: profile details", () => {
    test("saves trimmed details and updates the signed-in user", async () => {
        authService.editProfile.mockResolvedValue({ user: { fullName: "Ama K. Mensah" } });
        renderProfile();
        const form = formWithHeading("Profile Details");
        const name = within(form).getByLabelText("Full Name");

        await userEvent.clear(name);
        await userEvent.type(name, "  Ama K. Mensah ");
        await userEvent.clear(within(form).getByLabelText("Phone Number"));
        await userEvent.click(within(form).getByRole("button", { name: "Save profile" }));

        expect(authService.editProfile).toHaveBeenCalledWith({
            fullName: "Ama K. Mensah",
            phoneNumber: undefined,
            region: "Ashanti",
        });
        expect(updateUser).toHaveBeenCalledWith({ fullName: "Ama K. Mensah" });
        expect(await within(form).findByText("Profile updated successfully")).toBeInTheDocument();
    });

    test("an agent also saves a bio", async () => {
        authService.editProfile.mockResolvedValue({});
        renderProfile({ ...FARMER, role: "AGENT", bio: "" });
        const form = formWithHeading("Profile Details");

        await userEvent.type(within(form).getByLabelText("Bio"), "Ten years in extension work");
        await userEvent.click(within(form).getByRole("button", { name: "Save profile" }));

        expect(authService.editProfile).toHaveBeenCalledWith(
            expect.objectContaining({ bio: "Ten years in extension work" }),
        );
    });

    test("shows why saving failed", async () => {
        authService.editProfile.mockRejectedValue(new Error("Phone number is invalid"));
        renderProfile();
        const form = formWithHeading("Profile Details");

        await userEvent.click(within(form).getByRole("button", { name: "Save profile" }));

        expect(await within(form).findByText("Phone number is invalid")).toBeInTheDocument();
    });
});

describe("Profile page: profile photo", () => {
    test("uploads a chosen photo", async () => {
        authService.uploadProfilePhoto.mockResolvedValue({ user: { profilePhotoUrl: "new.jpg" } });
        const { container } = renderProfile();
        const photo = image("me.jpg");

        await userEvent.upload(photoInput(container), photo);

        expect(authService.uploadProfilePhoto).toHaveBeenCalledWith(photo);
        expect(updateUser).toHaveBeenCalledWith({ profilePhotoUrl: "new.jpg" });
        expect(await screen.findByText("Profile photo updated successfully.")).toBeInTheDocument();
    });

    test("rejects a file that is not an image", async () => {
        const { container } = renderProfile();

        await userEvent.upload(photoInput(container), image("cv.pdf", "application/pdf"), { applyAccept: false });

        expect(screen.getByText("Please upload a JPG, PNG, or WEBP image.")).toBeInTheDocument();
        expect(authService.uploadProfilePhoto).not.toHaveBeenCalled();
    });

    test("deleting is unavailable without a photo", () => {
        renderProfile();

        expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
    });

    test("deleting the photo clears it from the signed-in user", async () => {
        authService.deleteProfilePhoto.mockResolvedValue({});
        renderProfile({ ...FARMER, profilePhotoUrl: "me.jpg" });

        await userEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(updateUser).toHaveBeenCalledWith({
            profilePhotoUrl: null,
            avatarUrl: null,
            profileImage: null,
            photoUrl: null,
        });
        expect(await screen.findByText("Profile photo removed.")).toBeInTheDocument();
    });
});

describe("Profile page: change email", () => {
    const fillEmailForm = async (email, password) => {
        const form = formWithHeading("Change Email");
        if (email) await userEvent.type(within(form).getByLabelText("New Email"), email);
        if (password) await userEvent.type(within(form).getByLabelText("Current Password"), password);
        await userEvent.click(within(form).getByRole("button", { name: /Request email change/ }));
        return form;
    };

    test("shows the current email", () => {
        renderProfile();

        expect(screen.getByText("Current email: ama@example.test")).toBeInTheDocument();
    });

    test("needs both fields", async () => {
        renderProfile();

        const form = await fillEmailForm("new@example.test", "");

        expect(within(form).getByText("New email and current password are required.")).toBeInTheDocument();
    });

    test("needs a valid address", async () => {
        renderProfile();

        const form = await fillEmailForm("ama@farm", "secret123");

        expect(within(form).getByText("Enter a valid new email address.")).toBeInTheDocument();
        expect(authService.requestEmailChange).not.toHaveBeenCalled();
    });

    test("sends the request and clears the form", async () => {
        authService.requestEmailChange.mockResolvedValue({});
        renderProfile();

        const form = await fillEmailForm(" new@example.test ", "secret123");

        expect(authService.requestEmailChange).toHaveBeenCalledWith({
            newEmail: "new@example.test",
            password: "secret123",
        });
        expect(
            await within(form).findByText("Verification email sent to your new email address"),
        ).toBeInTheDocument();
        expect(within(form).getByLabelText("New Email")).toHaveValue("");
    });

    test("shows why the request failed", async () => {
        authService.requestEmailChange.mockRejectedValue(new Error("Wrong password"));
        renderProfile();

        const form = await fillEmailForm("new@example.test", "nope");

        expect(await within(form).findByText("Wrong password")).toBeInTheDocument();
    });
});

describe("Profile page: change password", () => {
    const fillPasswordForm = async ({ current = "", next = "", confirm = "" }) => {
        const form = formWithHeading("Change Password");
        if (current) await userEvent.type(within(form).getByLabelText("Current Password"), current);
        if (next) await userEvent.type(within(form).getByLabelText("New Password"), next);
        if (confirm) await userEvent.type(within(form).getByLabelText("Confirm New Password"), confirm);
        await userEvent.click(within(form).getByRole("button", { name: /Update password/ }));
        return form;
    };

    test("needs the current and new passwords", async () => {
        renderProfile();

        const form = await fillPasswordForm({ next: "newpass123" });

        expect(within(form).getByText("Current password and new password are required.")).toBeInTheDocument();
    });

    test("needs 8 characters and a number", async () => {
        renderProfile();

        const form = await fillPasswordForm({ current: "old", next: "password", confirm: "password" });

        expect(
            within(form).getByText("New password must be at least 8 characters and include a number."),
        ).toBeInTheDocument();
    });

    test("needs the confirmation to match", async () => {
        renderProfile();

        const form = await fillPasswordForm({ current: "old", next: "newpass123", confirm: "newpass124" });

        expect(within(form).getByText("New passwords do not match.")).toBeInTheDocument();
        expect(authService.changePassword).not.toHaveBeenCalled();
    });

    test("changes the password and clears the form", async () => {
        authService.changePassword.mockResolvedValue({ message: "Password changed" });
        renderProfile();

        const form = await fillPasswordForm({ current: "old", next: "newpass123", confirm: "newpass123" });

        expect(authService.changePassword).toHaveBeenCalledWith({
            currentPassword: "old",
            newPassword: "newpass123",
        });
        expect(await within(form).findByText("Password changed")).toBeInTheDocument();
        expect(within(form).getByLabelText("New Password")).toHaveValue("");
    });

    test("each password can be shown and hidden", async () => {
        renderProfile();
        const form = formWithHeading("Change Password");
        const newPassword = within(form).getByLabelText("New Password");
        const toggles = within(form).getAllByRole("button", { name: "Show password" });

        await userEvent.click(toggles[1]);

        expect(newPassword).toHaveAttribute("type", "text");
        expect(within(form).getByLabelText("Current Password")).toHaveAttribute("type", "password");
    });
});

describe("Profile page: close account", () => {
    const closeAccount = async (password) => {
        const form = formWithHeading("Close Account");
        if (password) await userEvent.type(within(form).getByLabelText("Confirm with Password"), password);
        await userEvent.click(within(form).getByRole("button", { name: /Close account/ }));
        return form;
    };

    test("needs the password", async () => {
        renderProfile();

        const form = await closeAccount("");

        expect(within(form).getByText("Password is required to delete your account.")).toBeInTheDocument();
    });

    const confirmDialog = () => screen.getByRole("alertdialog", { name: "Close your account?" });

    test("asks for confirmation, naming the account", async () => {
        renderProfile();

        await closeAccount("secret123");

        expect(confirmDialog()).toHaveTextContent("ama@example.test");
        expect(within(confirmDialog()).getByRole("button", { name: "Keep my account" })).toHaveFocus();
        expect(authService.deleteAccount).not.toHaveBeenCalled();
    });

    test("keeping the account closes the dialog without deleting", async () => {
        renderProfile();
        await closeAccount("secret123");

        await userEvent.click(within(confirmDialog()).getByRole("button", { name: "Keep my account" }));

        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(authService.deleteAccount).not.toHaveBeenCalled();
    });

    test("Escape closes the dialog without deleting", async () => {
        renderProfile();
        await closeAccount("secret123");

        await userEvent.keyboard("{Escape}");

        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(authService.deleteAccount).not.toHaveBeenCalled();
    });

    test("deletes the account once confirmed, signs out and goes home", async () => {
        authService.deleteAccount.mockResolvedValue({});
        renderProfile();

        await closeAccount("secret123");
        await userEvent.click(within(confirmDialog()).getByRole("button", { name: "Close account" }));

        expect(authService.deleteAccount).toHaveBeenCalledWith({ password: "secret123" });
        await waitFor(() => expect(screen.getByText("Home page")).toBeInTheDocument());
        expect(logout).toHaveBeenCalled();
    });

    test("shows why deleting failed", async () => {
        authService.deleteAccount.mockRejectedValue(new Error("Wrong password"));
        renderProfile();

        const form = await closeAccount("nope");
        await userEvent.click(within(confirmDialog()).getByRole("button", { name: "Close account" }));

        expect(await within(form).findByText("Wrong password")).toBeInTheDocument();
        expect(logout).not.toHaveBeenCalled();
    });
});

describe("Profile page: commission rate", () => {
    const AGENT = { ...FARMER, role: "AGENT" };
    const rateInput = () => screen.getByLabelText("New rate (%)");
    const updateButton = () => screen.getByRole("button", { name: "Update rate" });
    const typeRate = async (rate) => {
        await userEvent.clear(rateInput());
        await userEvent.type(rateInput(), rate);
    };

    test("is only there for agents", () => {
        renderProfile();

        expect(screen.queryByRole("heading", { name: "Commission Rate" })).not.toBeInTheDocument();
        expect(agentsService.getMyCommission).not.toHaveBeenCalled();
    });

    test("shows the current rate and saves a new one", async () => {
        agentsService.updateCommissionRate.mockResolvedValue({ message: "Commission rate updated" });
        renderProfile(AGENT);
        expect(await screen.findByText("Current rate: 5%")).toBeInTheDocument();
        expect(updateButton()).toBeDisabled();

        await typeRate("7.5");
        await userEvent.click(updateButton());

        expect(agentsService.updateCommissionRate).toHaveBeenCalledWith(7.5);
        expect(await screen.findByText("Commission rate updated")).toBeInTheDocument();
        expect(screen.getByText("Current rate: 7.5%")).toBeInTheDocument();
    });

    test("refuses a rate outside the range without asking the server", async () => {
        renderProfile(AGENT);
        await screen.findByText("Current rate: 5%");

        await typeRate("11");
        await userEvent.click(updateButton());

        expect(screen.getByRole("alert")).toHaveTextContent("Enter a rate from 2% to 10%.");
        expect(agentsService.updateCommissionRate).not.toHaveBeenCalled();
    });

    test("shows why saving failed and keeps the current rate", async () => {
        agentsService.updateCommissionRate.mockRejectedValue(new Error("Too many requests"));
        renderProfile(AGENT);
        await screen.findByText("Current rate: 5%");

        await typeRate("6");
        await userEvent.click(updateButton());

        expect(await screen.findByText("Too many requests")).toBeInTheDocument();
        expect(screen.getByText("Current rate: 5%")).toBeInTheDocument();
    });

    test("a rate can still be set when the current one can't be loaded", async () => {
        agentsService.getMyCommission.mockRejectedValue(new Error("offline"));
        renderProfile(AGENT);

        expect(await screen.findByText(/couldn't load your current rate/)).toBeInTheDocument();
        expect(rateInput()).toBeEnabled();
    });
});
