/**
 * Acceptance tests for the admin user management page.
 * adminService is faked; the admin layout is stubbed to its children.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import AdminUsers from "@/pages/AdminUsers";

vi.mock("@/lib", () => ({
    adminService: {
        getAllUsers: vi.fn(),
        updateUser: vi.fn(),
        deleteUser: vi.fn(),
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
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

const roleSelect = () => screen.getByRole("combobox", { name: "Filter by role" });
const statusSelect = () => screen.getByRole("combobox", { name: "Filter by status" });
const searchBox = () => screen.getByRole("searchbox", { name: "Search users by name or email" });

beforeEach(() => {
    useAuth.mockReturnValue({ user: { id: "admin-me", fullName: "Admin Ada" } });
});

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
        expect(searchBox()).toHaveValue("Ama Mensah");
    });

    test("filters by role and status", async () => {
        await renderUsers();
        await userEvent.selectOptions(roleSelect(), "BUYER");
        await waitFor(() => expect(lastQuery().role).toBe("BUYER"));

        await userEvent.selectOptions(statusSelect(), "false");
        await waitFor(() => expect(lastQuery().isActive).toBe(false));
    });

    test("changing page size starts from the first page", async () => {
        await renderUsers({ pagination: { total: 45, totalPages: 3 } });

        await userEvent.selectOptions(screen.getByRole("combobox", { name: "Users per page" }), "50");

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
        await userEvent.selectOptions(roleSelect(), "AGENT");
        await waitFor(() => expect(lastQuery().role).toBe("AGENT"));

        await userEvent.click(screen.getByRole("button", { name: "Clear" }));

        await waitFor(() =>
            expect(lastQuery()).toEqual({ role: undefined, isActive: undefined, search: undefined, page: 1, limit: 20 }),
        );
        expect(searchBox()).toHaveValue("");
    });

    test("searches only when asked, keeping the box and what was typed", async () => {
        await renderUsers();
        const callsBefore = adminService.getAllUsers.mock.calls.length;

        await userEvent.type(searchBox(), "ama mensah");
        expect(adminService.getAllUsers.mock.calls.length).toBe(callsBefore);

        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(lastQuery().search).toBe("ama mensah"));
        expect(searchBox()).toHaveValue("ama mensah");
        expect(searchBox()).toHaveFocus();

        await userEvent.clear(searchBox());
        await userEvent.type(searchBox(), "kofi");
        await userEvent.click(screen.getByRole("button", { name: "Search" }));
        await waitFor(() => expect(lastQuery().search).toBe("kofi"));
    });

    test("a new filter starts from the first page", async () => {
        await renderUsers({ pagination: { total: 45, totalPages: 3 } });
        await userEvent.click(screen.getByRole("button", { name: "Next" }));
        await waitFor(() => expect(lastQuery().page).toBe(2));

        await userEvent.selectOptions(roleSelect(), "FARMER");

        await waitFor(() => expect(lastQuery()).toMatchObject({ role: "FARMER", page: 1 }));
    });

    test("shows roles as words", async () => {
        await renderUsers();

        expect(within(row("User ama")).getByText("Farmer")).toBeInTheDocument();
        expect(within(row("User kofi")).getByText("Buyer")).toBeInTheDocument();
        expect(within(roleSelect()).getByRole("option", { name: "Agent" })).toHaveValue("AGENT");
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
        adminService.getAllUsers.mockResolvedValue(usersResponse([{ ...AMA, isActive: false }, KOFI]));

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Disable" }));
        expect(adminService.updateUser).not.toHaveBeenCalled();
        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Confirm Disable" }));

        expect(adminService.updateUser).toHaveBeenCalledWith("ama", { isActive: false });
        expect(await screen.findByText("User account disabled successfully.")).toBeInTheDocument();
        await waitFor(() => expect(within(row("User ama")).getByText("Inactive")).toBeInTheDocument());
    });

    test("cancelling a disable keeps the user active", async () => {
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Disable" }));
        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Cancel" }));

        expect(adminService.updateUser).not.toHaveBeenCalled();
        expect(within(row("User ama")).getByText("Active")).toBeInTheDocument();
    });

    test("the list is fetched again after a change, so filters stay true", async () => {
        adminService.updateUser.mockResolvedValue({});
        await renderUsers();
        await userEvent.selectOptions(statusSelect(), "true");
        await waitFor(() => expect(lastQuery().isActive).toBe(true));
        const callsBefore = adminService.getAllUsers.mock.calls.length;
        adminService.getAllUsers.mockResolvedValue(usersResponse([KOFI]));

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Disable" }));
        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Confirm Disable" }));

        await waitFor(() => expect(adminService.getAllUsers.mock.calls.length).toBeGreaterThan(callsBefore));
        await waitFor(() => expect(screen.queryByText("User ama")).not.toBeInTheDocument());
        expect(lastQuery()).toMatchObject({ isActive: true, page: 1 });
    });

    test("your own row offers no disable or delete", async () => {
        await renderUsers({ users: [person("admin-me", { fullName: "Admin Ada", role: "ADMIN" }), AMA] });
        const own = row("Admin Ada");

        expect(within(own).getByText("You")).toBeInTheDocument();
        expect(within(own).queryByRole("button", { name: "Disable" })).not.toBeInTheDocument();
        expect(within(own).queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
        expect(within(row("User ama")).getByRole("button", { name: "Delete" })).toBeInTheDocument();
    });

    test("editing your own account locks your role and access", async () => {
        await renderUsers({ users: [person("admin-me", { fullName: "Admin Ada", role: "ADMIN" })] });

        await userEvent.click(within(row("Admin Ada")).getByRole("button", { name: "Edit" }));

        const dialog = screen.getByRole("dialog", { name: "Update User" });
        expect(within(dialog).getByLabelText("Role")).toBeDisabled();
        expect(within(dialog).getByLabelText("Active account")).toBeDisabled();
        expect(within(dialog).getByLabelText("Email verified")).toBeEnabled();
        expect(dialog).toHaveTextContent("This is your account.");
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
        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Confirm Disable" }));

        expect(await screen.findByText("You cannot disable your own account")).toBeInTheDocument();
        vi.restoreAllMocks();
    });

    test("edits a user's role, access and verification", async () => {
        adminService.updateUser.mockResolvedValue({});
        await renderUsers();
        adminService.getAllUsers.mockResolvedValue(
            usersResponse([{ ...AMA, role: "AGENT", isVerified: false }, KOFI]),
        );

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Edit" }));
        const dialog = screen.getByRole("dialog", { name: "Update User" });
        expect(within(dialog).getByLabelText("Role")).toHaveFocus();
        await userEvent.selectOptions(within(dialog).getByLabelText("Role"), "AGENT");
        await userEvent.click(within(dialog).getByLabelText("Email verified"));
        await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(adminService.updateUser).toHaveBeenCalledWith("ama", {
            role: "AGENT",
            isActive: true,
            isVerified: false,
        });
        expect(await screen.findByText("User updated successfully.")).toBeInTheDocument();
        expect(screen.queryByText("Update User")).not.toBeInTheDocument();
        await waitFor(() => expect(within(row("User ama")).getByText("Agent")).toBeInTheDocument());
        expect(within(row("User ama")).getByText("Unverified")).toBeInTheDocument();
    });

    test("cancelling the edit changes nothing", async () => {
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Edit" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByText("Update User")).not.toBeInTheDocument();
        expect(adminService.updateUser).not.toHaveBeenCalled();
    });

    test("Escape closes the edit dialog", async () => {
        await renderUsers();

        await userEvent.click(within(row("User ama")).getByRole("button", { name: "Edit" }));
        await userEvent.keyboard("{Escape}");

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    test("deletes a user after confirming", async () => {
        adminService.deleteUser.mockResolvedValue({});
        await renderUsers();
        adminService.getAllUsers.mockResolvedValue(usersResponse([AMA]));

        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Delete" }));
        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Confirm Delete" }));

        expect(adminService.deleteUser).toHaveBeenCalledWith("kofi");
        expect(await screen.findByText("User deleted successfully.")).toBeInTheDocument();
        expect(screen.queryByText("User kofi")).not.toBeInTheDocument();
        await waitFor(() => expect(screen.getByText(/Total\s+users: 1\./)).toBeInTheDocument());
    });

    test("cancelling a delete keeps the user", async () => {
        await renderUsers();

        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Delete" }));
        await userEvent.click(within(row("User kofi")).getByRole("button", { name: "Cancel" }));

        expect(adminService.deleteUser).not.toHaveBeenCalled();
        expect(within(row("User kofi")).getByRole("button", { name: "Delete" })).toBeInTheDocument();
    });
});
