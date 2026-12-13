/**
 * The dashboard navbar: the signed-in user, links, search, the account menu
 * and the small-screen menu. Auth is faked; the notification bell is stubbed.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/ui/NotificationCenter", () => ({ default: () => null }));

const logout = vi.fn();

const Where = () => {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <p data-testid="location">{location.pathname + location.search}</p>
      <button type="button" onClick={() => navigate("/messages")}>
        open messages elsewhere
      </button>
    </>
  );
};

const renderAt = (path = "/farmer/dashboard", props = {}, user = { role: "FARMER", fullName: "Ama Mensah" }) => {
  useAuth.mockReturnValue({ user, logout });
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

const menuButton = () => screen.getByRole("button", { name: "Menu" });

test("shows the signed-in user's name and photo", () => {
  renderAt("/farmer/dashboard", {}, { fullName: "Ama Mensah", profilePhotoUrl: "https://example.test/ama.jpg" });
  expect(screen.getByText("Ama Mensah")).toBeInTheDocument();
  expect(document.querySelector('img[src="https://example.test/ama.jpg"]')).toBeInTheDocument();
});

test("without a name it shows an icon and 'Your account'", () => {
  renderAt("/farmer/dashboard", {}, null);
  expect(screen.getByRole("button", { name: "Account menu for Your account" })).toBeInTheDocument();
});

test("highlights a section's link on its sub-pages", () => {
  renderAt("/farmer/inventory/add-product");
  expect(screen.getByRole("link", { name: "Inventory" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
});

test("searches the marketplace", async () => {
  const user = renderAt();
  await user.type(screen.getByRole("searchbox", { name: "Search the marketplace" }), " maize {Enter}");
  expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace\?search=maize$/);
});

test("an empty search opens the marketplace", async () => {
  const user = renderAt();
  await user.type(screen.getByRole("searchbox", { name: "Search the marketplace" }), "{Enter}");
  expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace$/);
});

test("the search can be left out, and the links replaced", async () => {
  const user = renderAt("/farmer/dashboard", { showSearch: false, navLinks: [{ label: "Home", to: "/agent" }] });
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/agent");
  await user.click(menuButton());
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});

test("the logo goes to the farmer dashboard", () => {
  renderAt("/farmer/ledger");
  expect(screen.getByRole("link", { name: "FarmBridge" })).toHaveAttribute("href", "/farmer/dashboard");
});

test("the account menu opens the profile, orders and messages, and closes on Escape", async () => {
  const user = renderAt();
  const toggle = screen.getByRole("button", { name: "Account menu for Ama Mensah" });
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Your profile" })).toHaveAttribute("href", "/profile");
  expect(screen.getByRole("link", { name: "Your orders" })).toHaveAttribute("href", "/orders");
  expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute("href", "/messages");
  expect(screen.queryByRole("link", { name: "Your dashboard" })).not.toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("link", { name: "Your profile" })).not.toBeInTheDocument();
  expect(toggle).toHaveFocus();

  await user.click(toggle);
  await user.click(screen.getByTestId("location"));
  expect(screen.queryByRole("link", { name: "Your profile" })).not.toBeInTheDocument();
});

test("logging out goes to the login page", async () => {
  const user = renderAt();
  await user.click(screen.getByRole("button", { name: "Account menu for Ama Mensah" }));
  await user.click(screen.getByRole("button", { name: "Log out" }));
  expect(logout).toHaveBeenCalled();
  expect(await screen.findByText("/login")).toBeInTheDocument();
});

test("the small-screen menu has the search and links, and says when it's open", async () => {
  const user = renderAt();
  expect(menuButton()).toHaveAttribute("aria-expanded", "false");
  await user.click(menuButton());
  expect(menuButton()).toHaveAttribute("aria-expanded", "true");
  expect(screen.getAllByRole("searchbox", { name: "Search the marketplace" })).toHaveLength(2);

  const links = screen.getAllByRole("link", { name: "Ledger" });
  expect(links).toHaveLength(2);
  await user.click(links[1]);
  expect(screen.getByTestId("location")).toHaveTextContent("/farmer/ledger");
  expect(screen.getAllByRole("link", { name: "Ledger" })).toHaveLength(1);
});

test("the small-screen menu closes on Escape and when the page changes", async () => {
  const user = renderAt();
  await user.click(menuButton());
  await user.keyboard("{Escape}");
  expect(menuButton()).toHaveAttribute("aria-expanded", "false");

  await user.click(menuButton());
  await user.click(screen.getByRole("button", { name: "open messages elsewhere" }));
  expect(menuButton()).toHaveAttribute("aria-expanded", "false");
});
