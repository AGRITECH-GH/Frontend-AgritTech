/**
 * The marketplace navbar: cart count, the account menu and logging in or
 * out. Search has its own tests in NavbarSearch.test.jsx.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { cartService, getGuestCartCount } from "@/lib";
import { notifyCartChanged } from "@/lib/cartService";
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

const kwesi = { id: "u1", role: "BUYER", fullName: "Kwesi Appiah", email: "kwesi@example.test" };
const ama = { id: "f1", role: "FARMER", fullName: "Ama Mensah", email: "ama@example.test" };
const cartWith = (n) => ({ cart: { items: Array.from({ length: n }, (_, i) => ({ id: i })) } });

beforeEach(() => {
  getGuestCartCount.mockReturnValue(0);
  cartService.getCart.mockResolvedValue(cartWith(0));
  logout.mockResolvedValue();
});

afterEach(() => vi.clearAllMocks());

const cartLink = () => screen.getByRole("link", { name: /^Cart/ });
const openMenu = (user, name) => user.click(screen.getByRole("button", { name: `Account menu for ${name}` }));

describe("cart count", () => {
  test("a guest sees their stored cart and it follows changes", () => {
    getGuestCartCount.mockReturnValue(2);
    renderAt("/marketplace");
    expect(cartLink()).toHaveAccessibleName("Cart, 2 items");
    expect(cartService.getCart).not.toHaveBeenCalled();

    getGuestCartCount.mockReturnValue(1);
    act(() => window.dispatchEvent(new CustomEvent("guest-cart:changed")));
    expect(cartLink()).toHaveAccessibleName("Cart, 1 item");
  });

  test("a buyer's count reloads whenever their cart changes", async () => {
    cartService.getCart.mockResolvedValue(cartWith(3));
    renderAt("/marketplace", kwesi);
    await waitFor(() => expect(cartLink()).toHaveTextContent("3"));

    cartService.getCart.mockResolvedValue(cartWith(0));
    act(() => notifyCartChanged());
    await waitFor(() => expect(cartLink()).toHaveAccessibleName("Cart"));
    expect(cartLink()).toHaveTextContent(/^$/);
  });

  test("shows 99+ past 99", async () => {
    cartService.getCart.mockResolvedValue({ items: Array.from({ length: 120 }, (_, i) => ({ id: i })) });
    renderAt("/marketplace", kwesi);
    await waitFor(() => expect(cartLink()).toHaveTextContent("99+"));
  });

  test("an unreadable cart shows no count", async () => {
    cartService.getCart.mockRejectedValue(new Error("down"));
    renderAt("/marketplace", kwesi);
    await waitFor(() => expect(cartService.getCart).toHaveBeenCalled());
    expect(cartLink()).toHaveTextContent(/^$/);
    expect(cartLink()).toHaveAttribute("href", "/cart");
  });
});

describe("account", () => {
  test("a guest can log in and come back to the page", () => {
    renderAt("/marketplace/l1?tab=reviews");
    const login = screen.getByRole("link", { name: "Log in" });
    expect(decodeURIComponent(login.getAttribute("href"))).toBe("/login?redirect=/marketplace/l1?tab=reviews");
  });

  test("shows the buyer's initial, or their photo", () => {
    renderAt("/marketplace", kwesi);
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.getByText("Kwesi Appiah")).toBeInTheDocument();
  });

  test("shows the photo when there is one", () => {
    renderAt("/marketplace", { ...kwesi, profilePhotoUrl: "https://example.test/k.jpg" });
    expect(document.querySelector('img[src="https://example.test/k.jpg"]')).toBeInTheDocument();
  });

  test("the menu has a name, says when it's open, and links to the account", async () => {
    const user = renderAt("/marketplace", kwesi);
    const button = screen.getByRole("button", { name: "Account menu for Kwesi Appiah" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    expect(screen.getByText("kwesi@example.test")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Your profile" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: "Your orders" })).toHaveAttribute("href", "/orders");
    expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute("href", "/messages");
    expect(screen.queryByRole("link", { name: "Your dashboard" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Your orders" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/orders");
    expect(screen.queryByRole("link", { name: "Your profile" })).not.toBeInTheDocument();
  });

  test("a farmer gets a way back to their dashboard", async () => {
    const user = renderAt("/marketplace", ama);
    await openMenu(user, "Ama Mensah");
    expect(screen.getByRole("link", { name: "Your dashboard" })).toHaveAttribute("href", "/farmer/dashboard");
  });

  test("Escape or a click elsewhere closes the menu", async () => {
    const user = renderAt("/marketplace", kwesi);
    await openMenu(user, "Kwesi Appiah");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("link", { name: "Your profile" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account menu for Kwesi Appiah" })).toHaveFocus();

    await openMenu(user, "Kwesi Appiah");
    await user.click(screen.getByTestId("location"));
    expect(screen.queryByRole("link", { name: "Your profile" })).not.toBeInTheDocument();
  });

  test("logging out shows it's working, then goes to the login page", async () => {
    let finish;
    logout.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const user = renderAt("/marketplace", kwesi);
    await openMenu(user, "Kwesi Appiah");
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(screen.getByRole("button", { name: "Logging out…" })).toBeDisabled();

    await act(async () => finish());
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/login$/);
  });

  test("the logo opens the marketplace", () => {
    renderAt("/cart");
    expect(screen.getByRole("link", { name: "FarmBridge marketplace" })).toHaveAttribute("href", "/marketplace");
  });

  test("the trust strip uses words, not emoji", () => {
    renderAt("/marketplace");
    expect(screen.getByText("Cash on delivery available")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
