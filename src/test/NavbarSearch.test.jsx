/**
 * The marketplace navbar's search box: where it sends people, and that it
 * follows the address.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib", () => ({ cartService: { getCart: vi.fn() }, getGuestCartCount: () => 0 }));
vi.mock("@/components/VerificationBanner", () => ({ default: () => null }));

const Probe = () => {
    const location = useLocation();
    const navigate = useNavigate();
    return (
        <>
            <p data-testid="location">{location.pathname + location.search}</p>
            <button type="button" onClick={() => navigate("/marketplace")}>reset marketplace</button>
        </>
    );
};

const renderAt = (entry) => {
    useAuth.mockReturnValue({ user: null, logout: vi.fn() });
    render(
        <MemoryRouter initialEntries={[entry]}>
            <MarketplaceNavbar />
            <Routes>
                <Route path="/" element={<Navigate to="/marketplace" replace />} />
                <Route path="*" element={<Probe />} />
            </Routes>
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const searchFor = async (user, text) => {
    const box = screen.getByRole("textbox", { name: "Search the marketplace" });
    await user.clear(box);
    if (text) await user.type(box, text);
    await user.keyboard("{Enter}");
};

describe("Navbar search", () => {
    test("searches the marketplace, keeping its filters but not its page", async () => {
        const user = renderAt("/marketplace?region=Volta&page=3");
        await searchFor(user, "okra");
        expect(screen.getByTestId("location")).toHaveTextContent("/marketplace?region=Volta&search=okra");
    });

    test("starts a fresh marketplace search from other pages", async () => {
        const user = renderAt("/cart?step=2");
        await searchFor(user, "yam");
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace\?search=yam$/);
    });

    test("an empty search removes the search", async () => {
        const user = renderAt("/marketplace?search=okra");
        await searchFor(user, "");
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace$/);
    });

    test("the box empties when the address loses its search", async () => {
        const user = renderAt("/marketplace?search=okra");
        expect(screen.getByRole("textbox", { name: "Search the marketplace" })).toHaveValue("okra");
        await user.click(screen.getByRole("button", { name: "reset marketplace" }));
        expect(screen.getByRole("textbox", { name: "Search the marketplace" })).toHaveValue("");
    });

    test("makes no claims the platform can't back", () => {
        renderAt("/marketplace");
        expect(screen.queryByText(/organic/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/nationwide delivery/i)).not.toBeInTheDocument();
        expect(screen.getByText(/Cash on delivery available/)).toBeInTheDocument();
    });
});
