/**
 * Acceptance tests for the role setup page that farmers and agents finish
 * before using their dashboards. Auth and the auth service are faked; a
 * probe shows where the page sends the user.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { authService } from "@/lib";
import agentsService from "@/lib/agentsService";
import { useAuth } from "@/context/useAuth";
import CompleteRoleSetup from "@/pages/CompleteRoleSetup";

vi.mock("@/lib", () => ({
    authService: { getRoleSetupStatus: vi.fn(), completeRoleSetup: vi.fn() },
}));
vi.mock("@/lib/agentsService", () => ({ default: { getCommissionRange: vi.fn() } }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const updateUser = vi.fn();
const logout = vi.fn();

const FARMER_MISSING = ["phoneNumber", "region", "nationalId", "farmRegistration", "businessCertificate"];
const AGENT_MISSING = ["phoneNumber", "assignedRegion", "commissionRate", "bio"];

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
};

const renderSetup = ({ role = "FARMER", user = {}, missingFields, status } = {}) => {
    useAuth.mockReturnValue({ user: { id: "u1", role, fullName: "Ama Mensah", ...user }, updateUser, logout });
    if (status) authService.getRoleSetupStatus.mockImplementation(status);
    else {
        authService.getRoleSetupStatus.mockResolvedValue({
            role,
            roleSetupComplete: false,
            missingFields: missingFields ?? (role === "AGENT" ? AGENT_MISSING : FARMER_MISSING),
        });
    }
    render(
        <MemoryRouter initialEntries={["/complete-role-setup"]}>
            <Routes>
                <Route path="/complete-role-setup" element={<CompleteRoleSetup />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const pdf = (name, size = 1000) => {
    const file = new File(["x"], name, { type: "application/pdf" });
    Object.defineProperty(file, "size", { value: size });
    return file;
};

const field = (name) => screen.getByLabelText(name);
const finish = (user) => user.click(screen.getByRole("button", { name: /finish setup/i }));
const ready = () => screen.findByRole("heading", { level: 1 });

const fillFarmer = async (user) => {
    await user.type(field("Phone number"), "024 000 0000");
    await user.selectOptions(field("Region"), "Ashanti");
    await user.upload(field("National ID"), pdf("id.pdf"));
    await user.upload(field("Farm registration"), pdf("farm.pdf"));
    await user.upload(field("Business certificate"), pdf("business.pdf"));
};

beforeEach(() => {
    vi.clearAllMocks();
    agentsService.getCommissionRange.mockResolvedValue({ min: 2, max: 10, suggested: 5 });
    logout.mockResolvedValue();
    authService.completeRoleSetup.mockResolvedValue({
        roleSetupComplete: true,
        missingFields: [],
        user: { id: "u1", phoneNumber: "0240000000" },
    });
});

describe("Role setup for farmers", () => {
    test("explains in plain words what is needed and what happens to the documents", async () => {
        renderSetup();
        expect(await screen.findByRole("heading", { level: 1, name: "Finish setting up your farm account" })).toBeInTheDocument();
        expect(screen.getByText(/Our team checks the documents; you can follow the review on your profile/)).toBeInTheDocument();
        expect(screen.queryByText(/KYC|farmer screens/)).not.toBeInTheDocument();
        expect(screen.getByText("5 things left")).toBeInTheDocument();
        expect(screen.queryByText(/^Missing:/)).not.toBeInTheDocument();
    });

    test("labels every field and marks each document as required", async () => {
        renderSetup();
        await ready();
        expect(field("Phone number")).toHaveAttribute("autocomplete", "tel");
        expect(field("Region")).toBeInTheDocument();
        const documents = within(screen.getByRole("group", { name: "Documents" }));
        expect(documents.getAllByText("Required")).toHaveLength(3);
        expect(field("National ID")).toHaveAccessibleDescription("JPG, PNG, WEBP or PDF, up to 10 MB.");
    });

    test("sends the phone, region and documents, then opens the farmer dashboard", async () => {
        const user = renderSetup();
        await ready();
        await fillFarmer(user);
        await finish(user);

        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard"));
        const payload = authService.completeRoleSetup.mock.calls[0][0];
        expect(payload).toBeInstanceOf(FormData);
        expect(payload.get("phoneNumber")).toBe("024 000 0000");
        expect(payload.get("region")).toBe("Ashanti");
        expect(payload.get("nationalId").name).toBe("id.pdf");
        expect(payload.get("farmRegistration").name).toBe("farm.pdf");
        expect(payload.get("businessCertificate").name).toBe("business.pdf");
        expect(updateUser).toHaveBeenCalledWith({ id: "u1", phoneNumber: "0240000000" });
    });

    test("shows documents already on file and only asks for the missing one", async () => {
        const user = renderSetup({
            user: { phoneNumber: "0201112222", region: "Volta" },
            missingFields: ["businessCertificate"],
        });
        await ready();
        expect(screen.getByText("1 thing left")).toBeInTheDocument();
        expect(field("Phone number")).toHaveValue("0201112222");
        expect(field("Region")).toHaveValue("Volta");
        const documents = within(screen.getByRole("group", { name: "Documents" }));
        expect(documents.getAllByText("On file")).toHaveLength(2);
        expect(field("National ID")).toHaveAccessibleDescription("We have this already. Choose a file only to replace it.");

        await user.upload(field("Business certificate"), pdf("business.pdf"));
        await finish(user);
        await waitFor(() => expect(authService.completeRoleSetup).toHaveBeenCalled());
        const payload = authService.completeRoleSetup.mock.calls[0][0];
        expect(payload.get("nationalId")).toBeNull();
        expect(payload.get("businessCertificate").name).toBe("business.pdf");
    });

    test("checks the form before sending, beside each field, and moves to the first problem", async () => {
        const user = renderSetup();
        await ready();
        await finish(user);
        expect(authService.completeRoleSetup).not.toHaveBeenCalled();
        expect(field("Phone number")).toHaveFocus();
        expect(field("Phone number")).toHaveAccessibleDescription("Enter your phone number.");
        expect(field("Region")).toHaveAttribute("aria-invalid", "true");
        expect(field("Business certificate")).toHaveAccessibleDescription(expect.stringContaining("Upload your business certificate."));

        await user.type(field("Phone number"), "12345");
        expect(field("Phone number")).toHaveAttribute("aria-invalid", "false");
        await finish(user);
        expect(field("Phone number")).toHaveAccessibleDescription("Enter a Ghana number, like 024 000 0000 or +233 24 000 0000.");
    });

    test("refuses documents of the wrong type or over 10 MB before uploading", async () => {
        const user = renderSetup({ missingFields: ["nationalId"], user: { phoneNumber: "0240000000", region: "Volta" } });
        await ready();
        await user.upload(field("National ID"), pdf("big.pdf", 12 * 1024 * 1024));
        await finish(user);
        expect(field("National ID")).toHaveAccessibleDescription(expect.stringContaining("Each document must be 10 MB or less."));
        expect(authService.completeRoleSetup).not.toHaveBeenCalled();
    });

    test("marks the fields the server says are still missing", async () => {
        authService.completeRoleSetup.mockRejectedValue(
            Object.assign(new Error("Missing required role setup fields"), {
                status: 400,
                data: { missingFields: ["businessCertificate"] },
            }),
        );
        const user = renderSetup();
        await ready();
        await fillFarmer(user);
        await finish(user);
        expect(await screen.findByRole("alert")).toHaveTextContent("Some details are still missing. Fill in the marked fields.");
        expect(screen.queryByText("Missing required role setup fields")).not.toBeInTheDocument();
        expect(field("Business certificate")).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByText("1 thing left")).toBeInTheDocument();
    });

    test("says when FarmBridge can't be reached while saving, without the browser's wording", async () => {
        authService.completeRoleSetup.mockRejectedValue(new TypeError("Failed to fetch"));
        const user = renderSetup();
        await ready();
        await fillFarmer(user);
        await finish(user);
        expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't reach FarmBridge. Check your connection and try again.");
        expect(screen.getByRole("button", { name: /finish setup/i })).toBeEnabled();
    });

    test("says it is uploading the documents while it waits", async () => {
        authService.completeRoleSetup.mockReturnValue(new Promise(() => {}));
        const user = renderSetup();
        await ready();
        await fillFarmer(user);
        await finish(user);
        expect(screen.getByRole("button", { name: "Uploading your documents…" })).toBeDisabled();
    });

    test("goes straight to the dashboard when setup is already complete", async () => {
        renderSetup({ status: async () => ({ roleSetupComplete: true, missingFields: [] }) });
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard"));
    });

    test("shows a loading state while it checks the account", () => {
        renderSetup({ status: () => new Promise(() => {}) });
        expect(screen.getByRole("status", { name: "Loading your account setup" })).toBeInTheDocument();
    });

    test("says when the setup can't be loaded, without the server's wording, and can try again", async () => {
        let calls = 0;
        const user = renderSetup({
            status: async () => {
                calls += 1;
                if (calls === 1) throw Object.assign(new Error("Internal server error"), { status: 500 });
                return { roleSetupComplete: false, missingFields: FARMER_MISSING };
            },
        });
        expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load your account setup. Please try again.");
        expect(screen.queryByText("Internal server error")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /finish setup/i })).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    });

    test("can sign out instead of finishing", async () => {
        const user = renderSetup();
        await ready();
        expect(screen.getByText("Signed in as Ama Mensah")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Sign out" }));
        expect(logout).toHaveBeenCalled();
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/login"));
    });
});

describe("Role setup for agents", () => {
    test("asks for region, commission and a bio, and opens the agent dashboard", async () => {
        const user = renderSetup({ role: "AGENT" });
        expect(await screen.findByRole("heading", { level: 1, name: "Finish setting up your agent account" })).toBeInTheDocument();
        expect(screen.queryByRole("group", { name: "Documents" })).not.toBeInTheDocument();
        expect(field("Commission rate (%)")).toHaveAccessibleDescription(
            "Farmers see this rate when they choose an agent. From 2% to 10% of their sales.",
        );

        await user.type(field("Phone number"), "+233 24 000 0000");
        await user.selectOptions(field("Region you cover"), "Northern");
        await user.type(field("Short bio"), "Ten years in Tamale");
        await finish(user);

        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/agent/dashboard"));
        expect(authService.completeRoleSetup).toHaveBeenCalledWith({
            phoneNumber: "+233 24 000 0000",
            assignedRegion: "Northern",
            commissionRate: "5",
            bio: "Ten years in Tamale",
        });
    });

    test("keeps the commission within the allowed range", async () => {
        const user = renderSetup({ role: "AGENT" });
        await ready();
        await user.clear(field("Commission rate (%)"));
        await user.type(field("Commission rate (%)"), "11");
        await finish(user);
        expect(field("Commission rate (%)")).toHaveAccessibleDescription(expect.stringContaining("Enter a rate from 2% to 10%."));
        expect(authService.completeRoleSetup).not.toHaveBeenCalled();
    });

    test("says it is saving while it waits", async () => {
        authService.completeRoleSetup.mockReturnValue(new Promise(() => {}));
        const user = renderSetup({ role: "AGENT" });
        await ready();
        await user.type(field("Phone number"), "0240000000");
        await user.selectOptions(field("Region you cover"), "Northern");
        await user.type(field("Short bio"), "Tamale");
        await finish(user);
        expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    });
});

describe("Role setup for other roles", () => {
    test("sends a buyer to the marketplace without asking the server", async () => {
        renderSetup({ role: "BUYER" });
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/marketplace"));
        expect(authService.getRoleSetupStatus).not.toHaveBeenCalled();
    });
});
