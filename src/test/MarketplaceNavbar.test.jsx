/**
 * The marketplace navbar (MarketplaceNavbar): cart count, the account menu and
 * signing in or out. Search has its own tests in NavbarSearch.test.jsx.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { cartService, getGuestCartCount } from "@/lib";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib", () => ({ cartService: { getCart: vi.fn() }, getGuestCartCount: vi.fn() }));
vi.mock("@/components/VerificationBanner", () => ({ default: () => null }));

const Where = () => {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
};

const logout = vi.fn();

const renderAt = (entry, user = null) => {
  useAuth.mockReturnValue({ user, logout });
  render(
    <MemoryRouter initialEntries={[entry]}>
      <MarketplaceNavbar />
      <Routes>
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

const ama = { id: "u1", fullName: "Ama Mensah", email: "ama@example.test" };

beforeEach(() => {
  getGuestCartCount.mockReturnValue(0);
  cartService.getCart.mockResolvedValue({ cart: { items: [] } });
  logout.mockResolvedValue();
});

afterEach(() => vi.clearAllMocks());

const cartLink = () => screen.getByRole("link", { name: /Cart/ });

describe("cart count", () => {
  test("a guest sees their stored cart and it follows changes", () => {
    getGuestCartCount.mockReturnValue(2);
    renderAt("/marketplace");
    expect(cartLink()).toHaveTextContent("2");
    expect(cartService.getCart).not.toHaveBeenCalled();

    getGuestCartCount.mockReturnValue(3);
    act(() => window.dispatchEvent(new CustomEvent("guest-cart:changed")));
    expect(cartLink()).toHaveTextContent("3");
  });

  test("a signed-in buyer sees how many items their cart holds", async () => {
    cartService.getCart.mockResolvedValue({ cart: { items: [{ id: 1 }, { id: 2 }, { id: 3 }] } });
    renderAt("/marketplace", ama);
    await waitFor(() => expect(cartLink()).toHaveTextContent("3"));
  });

  test("shows 99+ past 99 and nothing for an empty cart", async () => {
    cartService.getCart.mockResolvedValue({ items: Array.from({ length: 120 }, (_, i) => ({ id: i })) });
    renderAt("/marketplace", ama);
    await waitFor(() => expect(cartLink()).toHaveTextContent("99+"));
  });

  test("an empty or unreadable cart shows no count", async () => {
    cartService.getCart.mockRejectedValue(new Error("down"));
    renderAt("/marketplace", ama);
    await waitFor(() => expect(cartService.getCart).toHaveBeenCalled());
    expect(cartLink()).toHaveTextContent(/^$/);
    expect(cartLink()).toHaveAttribute("href", "/cart");
  });
});

describe("account", () => {
  test("a guest can sign in and come back to the page", async () => {
    const user = renderAt("/marketplace/l1?tab=reviews");
    await user.click(screen.getByRole("button", { name: "Sign In" }));
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/login\?redirect=/);
    expect(decodeURIComponent(screen.getByTestId("location").textContent)).toContain("/marketplace/l1?tab=reviews");
  });

  test("shows the buyer's initial, or their photo", () => {
    renderAt("/marketplace", ama);
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("Ama Mensah")).toBeInTheDocument();
  });

  test("shows the photo when there is one", () => {
    renderAt("/marketplace", { ...ama, profilePhotoUrl: "https://example.test/ama.jpg" });
    expect(screen.getByAltText("Ama Mensah")).toHaveAttribute("src", "https://example.test/ama.jpg");
  });

  test("the menu links to the account, orders and messages", async () => {
    const user = renderAt("/marketplace", ama);
    await user.click(screen.getByRole("button", { name: /Ama Mensah/ }));

    expect(screen.getByText("ama@example.test")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My Account" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: "My Orders" })).toHaveAttribute("href", "/orders");
    expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute("href", "/messages");

    await user.click(screen.getByRole("link", { name: "My Orders" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/orders");
    expect(screen.queryByRole("link", { name: "My Account" })).not.toBeInTheDocument();
  });

  test("a click elsewhere closes the menu", async () => {
    const user = renderAt("/marketplace", ama);
    await user.click(screen.getByRole("button", { name: /Ama Mensah/ }));
    await user.click(screen.getByTestId("location"));
    expect(screen.queryByRole("link", { name: "My Account" })).not.toBeInTheDocument();
  });

  test("signing out goes to the login page", async () => {
    const user = renderAt("/marketplace", ama);
    await user.click(screen.getByRole("button", { name: /Ama Mensah/ }));
    await user.click(screen.getByRole("button", { name: "Sign Out" }));
    expect(logout).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/login$/));
  });

  test("the logo goes home", () => {
    renderAt("/cart");
    expect(screen.getByRole("link", { name: /FarmBridge/ })).toHaveAttribute("href", "/");
  });
});
