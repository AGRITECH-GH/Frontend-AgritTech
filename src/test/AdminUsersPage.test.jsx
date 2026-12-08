/**
 * Acceptance tests for the admin user management page.
 * adminService is faked; the admin layout is stubbed to its children.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import AdminUsers from "@/pages/AdminUsers";

vi.mock("@/lib", () => ({
    adminService: {
        getAllUsers: vi.fn(),
        updateUser: vi.fn(),
        deleteUser: vi.fn(),
    },
}));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const person = (id, overrides = {}) => ({
    id,
    fullName: `User ${id}`,
    email: `${id}@example.test`,
    role: "FARMER",
    isActive: true,
    isVerified: true,
    createdAt: "2026-01-10T09:00:00Z",
    ...overrides,
});

const AMA = person("ama");
const KOFI = person("kofi", { role: "BUYER", isActive: false, isVerified: false });

const usersResponse = (users, pagination = {}) => ({
    users,
    pagination: { total: users.length, page: 1, limit: 20, totalPages: 1, ...pagination },
});

const renderUsers = async ({ users = [AMA, KOFI], pagination, url = "/admin/users" } = {}) => {
    adminService.getAllUsers.mockResolvedValue(usersResponse(users, pagination));
    render(
        <MemoryRouter initialEntries={[url]}>
            <AdminUsers />
        </MemoryRouter>,
    );
    await screen.findByRole("table");
};

const row = (name) => screen.getByText(name).closest("tr");
const lastQuery = () => adminService.getAllUsers.mock.calls.at(-1)[0];

afterEach(() => {
    vi.clearAllMocks();
});

describe("Admin users: list", () => {
    test("lists users with their role, status and verification", async () => {
        await renderUsers();

        expect(adminService.getAllUsers).toHaveBeenCalledWith({
            role: undefined,
            isActive: undefined,
            search: undefined,
            page: 1,
            limit: 20,
        });
        expect(within(row("User ama")).getByText("ama@example.test")).toBeInTheDocument();
        expect(within(row("User ama")).getByText("Active")).toBeInTheDocument();
        expect(within(row("User ama")).getByText("Verified")).toBeInTheDocument();
        expect(within(row("User kofi")).getByText("Inactive")).toBeInTheDocument();
        expect(within(row("User kofi")).getByText("Unverified")).toBeInTheDocument();
    });

    test("starts with the search from the link", async () => {
        await renderUsers({ url: "/admin/users?q=Ama%20Mensah&sellerId=s1" });

        expect(lastQuery().search).toBe("Ama Mensah");
        expect(screen.getByPlaceholderText("Search by name or email")).toHaveValue("Ama Mensah");
    });

    test("filters by role and status", async () => {
        await renderUsers();
        await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "BUYER");
        await waitFor(() => expect(lastQuery().role).toBe("BUYER"));

        await userEvent.selectOptions(screen.getAllByRole("combobox")[1], "false");
        await waitFor(() => expect(lastQuery().isActive).toBe(false));
    });

    test("changing page size starts from the first page", async () => {
        await renderUsers({ pagination: { total: 45, totalPages: 3 } });

        await userEvent.selectOptions(screen.getAllByRole("combobox")[2], "50");

        await waitFor(() => expect(lastQuery()).toMatchObject({ limit: 50, page: 1 }));
    });

    test("pages forward and back", async () => {
        await renderUsers({ pagination: { total: 45, totalPages: 3 } });
        expect(screen.getByText(/Showing page 1 of 3\. Total\s+users: 45\./)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

        adminService.getAllUsers.mockResolvedValue(usersResponse([AMA], { total: 45, page: 2, totalPages: 3 }));
        await userEvent.click(screen.getByRole("button", { name: "Next" }));

        await waitFor(() => expect(lastQuery().page).toBe(2));
        await screen.findByText(/Showing page 2 of 3/);
        await userEvent.click(screen.getByRole("button", { name: "Previous" }));
        await waitFor(() => expect(lastQuery().page).toBe(1));
    });

    test("clear resets every filter", async () => {
        await renderUsers({ url: "/admin/users?q=ama" });
        await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "AGENT");
        await waitFor(() => expect(lastQuery().role).toBe("AGENT"));

        await userEvent.click(screen.getByRole("button", { name: "Clear" }));

        await waitFor(() =>
            expect(lastQuery()).toEqual({ role: undefined, isActive: undefined, search: undefined, page: 1, limit: 20 }),
        );
    });

    test("says when nobody matches", async () => {
        await renderUsers({ users: [] });

        expect(screen.getByText("No users found.")).toBeInTheDocument();
    });

    test("shows why the list failed to load", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        adminService.getAllUsers.mockRejectedValue(new Error("Server unavailable"));
        render(
            <MemoryRouter>
                <AdminUsers />
            </MemoryRouter>,
        );

        expect(await screen.findByText("Server unavailable")).toBeInTheDocument();
        vi.restoreAllMocks();
    });
});

describe("Admin users: actions", () => {
    test("disables an active user", async () => {
        adminService.updateUser.mockResolvedValue({});
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Disable" }));

        expect(adminService.updateUser).toHaveBeenCalledWith("ama", { isActive: false });
        expect(await screen.findByText("User account disabled successfully.")).toBeInTheDocument();
        expect(within(row("User ama")).getByText("Inactive")).toBeInTheDocument();
    });

    test("enables an inactive user", async () => {
        adminService.updateUser.mockResolvedValue({});
        await renderUsers();

        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Enable" }));

        expect(adminService.updateUser).toHaveBeenCalledWith("kofi", { isActive: true });
        expect(await screen.findByText("User account enabled successfully.")).toBeInTheDocument();
    });

    test("shows why an update failed", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        adminService.updateUser.mockRejectedValue(new Error("You cannot disable your own account"));
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Disable" }));

        expect(await screen.findByText("You cannot disable your own account")).toBeInTheDocument();
        vi.restoreAllMocks();
    });

    test("edits a user's role, access and verification", async () => {
        adminService.updateUser.mockResolvedValue({});
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Edit" }));
        expect(screen.getByText("Update User")).toBeInTheDocument();
        await userEvent.selectOptions(screen.getByLabelText("Role"), "AGENT");
        await userEvent.click(screen.getByLabelText("Verified user"));
        await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(adminService.updateUser).toHaveBeenCalledWith("ama", {
            role: "AGENT",
            isActive: true,
            isVerified: false,
        });
        expect(await screen.findByText("User updated successfully.")).toBeInTheDocument();
        expect(screen.queryByText("Update User")).not.toBeInTheDocument();
        expect(within(row("User ama")).getByText("AGENT")).toBeInTheDocument();
        expect(within(row("User ama")).getByText("Unverified")).toBeInTheDocument();
    });

    test("cancelling the edit changes nothing", async () => {
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Edit" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByText("Update User")).not.toBeInTheDocument();
        expect(adminService.updateUser).not.toHaveBeenCalled();
    });

    test("deletes a user after confirming", async () => {
        adminService.deleteUser.mockResolvedValue({});
        await renderUsers();

        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Delete" }));
        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Confirm Delete" }));

        expect(adminService.deleteUser).toHaveBeenCalledWith("kofi");
        expect(await screen.findByText("User deleted successfully.")).toBeInTheDocument();
        expect(screen.queryByText("User kofi")).not.toBeInTheDocument();
        expect(screen.getByText(/Total\s+users: 1\./)).toBeInTheDocument();
    });

    test("cancelling a delete keeps the user", async () => {
        await renderUsers();

        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Delete" }));
        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Cancel" }));

        expect(adminService.deleteUser).not.toHaveBeenCalled();
        expect(within(row("User kofi")).getByRole("button", { name: "Delete" })).toBeInTheDocument();
    });
});
