/**
 * Tests for the dashboard navbar's user display and active link.
 * Auth is faked; the notification bell is stubbed out.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/ui/NotificationCenter", () => ({ default: () => null }));

const renderNavbarAt = (path) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <DashboardNavbar />
        </MemoryRouter>,
    );

const signedInAs = (user) => useAuth.mockReturnValue({ user, logout: vi.fn() });

describe("DashboardNavbar", () => {
    test("shows the signed-in user's name and photo", () => {
        signedInAs({ name: "Ama", fullName: "Ama Mensah", profilePhotoUrl: "https://example.test/ama.jpg" });

        renderNavbarAt("/farmer/dashboard");

        expect(screen.getByText("Ama")).toBeInTheDocument();
        expect(screen.getByAltText("Ama")).toHaveAttribute("src", "https://example.test/ama.jpg");
    });

    test("falls back to the full name, then to Farmer", () => {
        signedInAs({ fullName: "Kofi Boateng" });
        const { unmount } = renderNavbarAt("/farmer/dashboard");
        expect(screen.getByText("Kofi Boateng")).toBeInTheDocument();
        unmount();

        signedInAs(null);
        renderNavbarAt("/farmer/dashboard");
        expect(screen.getByText("Farmer")).toBeInTheDocument();
    });

    test("highlights a section's link on its sub-pages", () => {
        signedInAs({ name: "Ama" });

        renderNavbarAt("/farmer/inventory/add-product");

        expect(screen.getByRole("link", { name: "Inventory" })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
    });
});

describe("DashboardNavbar actions", () => {
    const logout = vi.fn();
    const Where = () => {
        const location = useLocation();
        return <p data-testid="location">{location.pathname + location.search}</p>;
    };
    const renderWithRoutes = (props = {}, path = "/farmer/dashboard") => {
        useAuth.mockReturnValue({ user: { fullName: "Ama Mensah" }, logout });
        render(
            <MemoryRouter initialEntries={[path]}>
                <DashboardNavbar {...props} />
                <Routes>
                    <Route path="*" element={<Where />} />
                </Routes>
            </MemoryRouter>,
        );
        return userEvent.setup();
    };

    beforeEach(() => logout.mockResolvedValue());
    afterEach(() => vi.clearAllMocks());

    test("searches the marketplace", async () => {
        const user = renderWithRoutes();
        await user.type(screen.getByRole("searchbox", { name: "Search marketplace" }), " maize {Enter}");
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace\?search=maize$/);
    });

    test("an empty search opens the marketplace", async () => {
        const user = renderWithRoutes();
        await user.type(screen.getByRole("searchbox", { name: "Search marketplace" }), "{Enter}");
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace$/);
    });

    test("the search can be left out, and the links replaced", () => {
        renderWithRoutes({ showSearch: false, navLinks: [{ label: "Home", to: "/agent" }] });
        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
        expect(screen.getAllByRole("link", { name: "Home" })[0]).toHaveAttribute("href", "/agent");
        expect(screen.queryByRole("link", { name: "Ledger" })).not.toBeInTheDocument();
    });

    test("the logo goes to the farmer dashboard", () => {
        renderWithRoutes({}, "/farmer/ledger");
        expect(screen.getByRole("link", { name: /FarmBridge/ })).toHaveAttribute("href", "/farmer/dashboard");
    });

    test("the profile menu opens, and closes on Escape or a click elsewhere", async () => {
        const user = renderWithRoutes();
        const toggle = screen.getByRole("button", { name: "Profile menu" });
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByRole("menu", { name: "Profile actions" })).toBeInTheDocument();

        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();

        await user.click(toggle);
        await user.click(screen.getByTestId("location"));
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    test("the menu opens the profile and the orders", async () => {
        const user = renderWithRoutes();
        await user.click(screen.getByRole("button", { name: "Profile menu" }));
        await user.click(screen.getByRole("menuitem", { name: "View Profile" }));
        expect(screen.getByTestId("location")).toHaveTextContent("/profile");

        await user.click(screen.getByRole("button", { name: "Profile menu" }));
        expect(screen.getByRole("menuitem", { name: "My Orders" })).toHaveAttribute("href", "/orders");
    });

    test("logging out goes to the login page", async () => {
        const user = renderWithRoutes();
        await user.click(screen.getByRole("button", { name: "Profile menu" }));
        await user.click(screen.getByRole("menuitem", { name: "Log out" }));
        expect(logout).toHaveBeenCalled();

        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/login$/));
    });

    test("the mobile menu lists the links and closes when one is chosen", async () => {
        const user = renderWithRoutes();
        expect(screen.getAllByRole("link", { name: "Ledger" })).toHaveLength(1);
        await user.click(screen.getByRole("button", { name: "Toggle menu" }));
        const links = screen.getAllByRole("link", { name: "Ledger" });
        expect(links).toHaveLength(2);
        await user.click(links[1]);
        expect(screen.getByTestId("location")).toHaveTextContent("/farmer/ledger");
        expect(screen.getAllByRole("link", { name: "Ledger" })).toHaveLength(1);
    });
});
