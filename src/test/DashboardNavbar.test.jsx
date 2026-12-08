/**
 * Tests for the dashboard navbar's user display and active link.
 * Auth is faked; the notification bell is stubbed out.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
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
