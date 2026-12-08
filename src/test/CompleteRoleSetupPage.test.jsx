/**
 * Acceptance tests for the role setup page that farmers and agents finish
 * before using their dashboards. Auth and the auth service are faked; a
 * probe shows where the page sends the user.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { authService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import CompleteRoleSetup from "@/pages/CompleteRoleSetup";

vi.mock("@/lib", () => ({
    authService: { getRoleSetupStatus: vi.fn(), completeRoleSetup: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const updateUser = vi.fn();

const FARMER_MISSING = ["phoneNumber", "region", "nationalId", "farmRegistration", "businessCertificate"];
const AGENT_MISSING = ["phoneNumber", "assignedRegion", "commissionRate", "bio"];

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
};

const renderSetup = ({ role = "FARMER", user = {}, missingFields } = {}) => {
    useAuth.mockReturnValue({ user: { id: "u1", role, fullName: "Ama Mensah", ...user }, updateUser });
    authService.getRoleSetupStatus.mockResolvedValue({
        role,
        roleSetupComplete: false,
        missingFields: missingFields ?? (role === "AGENT" ? AGENT_MISSING : FARMER_MISSING),
    });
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

const file = (name) => new File(["x"], name, { type: "application/pdf" });

const fileInputs = () => document.querySelectorAll('input[type="file"]');

beforeEach(() => {
    vi.clearAllMocks();
    authService.completeRoleSetup.mockResolvedValue({
        roleSetupComplete: true,
        missingFields: [],
        user: { id: "u1", phoneNumber: "0240000000" },
    });
});

describe("Role setup for farmers", () => {
    test("asks for contact details and KYC documents, listing what is missing", async () => {
        renderSetup();
        expect(await screen.findByRole("heading", { level: 1, name: "Complete your farmer profile" })).toBeInTheDocument();
        expect(screen.getByText(/Missing: Phone number, Region, National ID document/)).toBeInTheDocument();
        expect(fileInputs()).toHaveLength(3);
    });

    test("sends the phone, region and documents, then opens the farmer dashboard", async () => {
        const user = renderSetup();
        await screen.findByRole("heading", { level: 1 });
        await user.type(screen.getByPlaceholderText(/\+233/), "0240000000");
        await user.selectOptions(screen.getByRole("combobox"), "Ashanti");
        const [id, farm, business] = fileInputs();
        await user.upload(id, file("id.pdf"));
        await user.upload(farm, file("farm.pdf"));
        await user.upload(business, file("business.pdf"));
        await user.click(screen.getByRole("button", { name: /complete setup/i }));

        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard"));
        const payload = authService.completeRoleSetup.mock.calls[0][0];
        expect(payload).toBeInstanceOf(FormData);
        expect(payload.get("phoneNumber")).toBe("0240000000");
        expect(payload.get("region")).toBe("Ashanti");
        expect(payload.get("nationalId").name).toBe("id.pdf");
        expect(payload.get("farmRegistration").name).toBe("farm.pdf");
        expect(payload.get("businessCertificate").name).toBe("business.pdf");
        expect(updateUser).toHaveBeenCalledWith({ id: "u1", phoneNumber: "0240000000" });
    });

    test("starts from the phone and region the account already has", async () => {
        renderSetup({ user: { phoneNumber: "0201112222", region: "Volta" } });
        await screen.findByRole("heading", { level: 1 });
        expect(screen.getByPlaceholderText(/\+233/)).toHaveValue("0201112222");
        expect(screen.getByRole("combobox")).toHaveValue("Volta");
    });

    test("goes straight to the dashboard when setup is already complete", async () => {
        useAuth.mockReturnValue({ user: { id: "u1", role: "FARMER" }, updateUser });
        authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: true, missingFields: [] });
        render(
            <MemoryRouter initialEntries={["/complete-role-setup"]}>
                <Routes>
                    <Route path="/complete-role-setup" element={<CompleteRoleSetup />} />
                    <Route path="*" element={<LocationProbe />} />
                </Routes>
            </MemoryRouter>,
        );
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard"));
    });

    test("says what is still missing when the server says setup isn't complete", async () => {
        authService.completeRoleSetup.mockResolvedValue({ roleSetupComplete: false, missingFields: ["businessCertificate"] });
        const user = renderSetup();
        await screen.findByRole("heading", { level: 1 });
        await user.click(screen.getByRole("button", { name: /complete setup/i }));
        expect(await screen.findByText("Some required information is still missing.")).toBeInTheDocument();
        expect(screen.getByText("Missing: Business certificate document")).toBeInTheDocument();
    });

    test("shows an error when saving fails", async () => {
        authService.completeRoleSetup.mockRejectedValue(Object.assign(new Error("Commission rate must be between 0 and 100"), { status: 400 }));
        const user = renderSetup();
        await screen.findByRole("heading", { level: 1 });
        await user.click(screen.getByRole("button", { name: /complete setup/i }));
        expect(await screen.findByText("Commission rate must be between 0 and 100")).toBeInTheDocument();
    });

    test("says it is saving while it waits", async () => {
        authService.completeRoleSetup.mockReturnValue(new Promise(() => {}));
        const user = renderSetup();
        await screen.findByRole("heading", { level: 1 });
        await user.click(screen.getByRole("button", { name: /complete setup/i }));
        expect(screen.getByRole("button", { name: /saving setup/i })).toBeDisabled();
    });
});

describe("Role setup for agents", () => {
    test("asks for region, commission and a bio, and opens the agent dashboard", async () => {
        const user = renderSetup({ role: "AGENT" });
        expect(await screen.findByRole("heading", { level: 1, name: "Complete your agent profile" })).toBeInTheDocument();
        expect(fileInputs()).toHaveLength(0);

        await user.type(screen.getByPlaceholderText(/\+233/), "0240000000");
        await user.selectOptions(screen.getByRole("combobox"), "Northern");
        await user.type(screen.getByRole("spinbutton"), "5");
        await user.type(screen.getByPlaceholderText(/experience/), "Ten years in Tamale");
        await user.click(screen.getByRole("button", { name: /complete setup/i }));

        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/agent/dashboard"));
        expect(authService.completeRoleSetup).toHaveBeenCalledWith({
            phoneNumber: "0240000000",
            assignedRegion: "Northern",
            commissionRate: "5",
            bio: "Ten years in Tamale",
        });
    });
});

describe("Role setup for other roles", () => {
    test("sends a buyer to the marketplace without asking the server", async () => {
        useAuth.mockReturnValue({ user: { id: "u1", role: "BUYER" }, updateUser });
        render(
            <MemoryRouter initialEntries={["/complete-role-setup"]}>
                <Routes>
                    <Route path="/complete-role-setup" element={<CompleteRoleSetup />} />
                    <Route path="*" element={<LocationProbe />} />
                </Routes>
            </MemoryRouter>,
        );
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/marketplace"));
        expect(authService.getRoleSetupStatus).not.toHaveBeenCalled();
    });
});
