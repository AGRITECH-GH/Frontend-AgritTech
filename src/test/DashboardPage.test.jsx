/**
 * The farmer dashboard page: greeting, figures, shortcuts, products,
 * barter offers, recent activity and asking for an agent.
 */
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthContext } from "@/context/useAuth";
import { agentsService, barterService, listingsService, ordersService } from "@/lib";
import Dashboard from "@/pages/Dashboard";

vi.mock("@/lib", () => ({
  listingsService: { getListings: vi.fn() },
  ordersService: { getMyOrders: vi.fn() },
  barterService: { getBarterRequests: vi.fn(), updateBarterStatus: vi.fn() },
  agentsService: { getAllAgents: vi.fn(), requestAgent: vi.fn() },
}));
vi.mock("@/components/ui/NotificationCenter", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const ama = { id: "f1", role: "FARMER", fullName: "Ama Mensah", region: "Ashanti" };
const mine = { seller: { id: "f1" } };

const LISTINGS = [
  { id: "l1", title: "Wheat grain", quantity: 100, quantityAvailable: 80, unit: "KG", pricePerUnit: 120, status: "ACTIVE", ...mine },
  { id: "l2", title: "Yellow corn", quantity: 100, quantityAvailable: 50, unit: "BAG", pricePerUnit: 98, status: "ACTIVE", ...mine },
  { id: "l3", title: "Soy beans", quantity: 100, quantityAvailable: 10, pricePerUnit: 110, status: "ACTIVE", ...mine },
];

const ORDERS = [
  { id: "abcdef123456", status: "PENDING", totalPrice: 250, buyer: { fullName: "Yaw" }, createdAt: "2026-12-01T10:00:00Z" },
  { id: "987654fedcba", status: "DELIVERED", totalPrice: 90, createdAt: "2026-11-28T10:00:00Z" },
];

const OFFERS = [
  {
    id: "b1",
    status: "PENDING",
    message: "Trade maize for wheat",
    offeredQuantity: 20,
    requestedQuantity: 10,
    requester: { id: "k1", fullName: "Kofi Boateng" },
    targetListing: { id: "l1", title: "Wheat grain", unit: "KG", ...mine },
    offeredListing: { id: "o1", title: "Maize", unit: "BAG" },
    createdAt: "2026-12-05T10:00:00Z",
  },
];

const Where = () => {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderDashboard = () => {
  render(
    <AuthContext.Provider value={{ user: ama, logout: vi.fn() }}>
      <MemoryRouter initialEntries={["/farmer/dashboard"]}>
        <Routes>
          <Route path="/farmer/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return userEvent.setup();
};

const loaded = () => screen.findByRole("heading", { name: "Barter offers" });
const offers = () => screen.getByRole("region", { name: "Barter offers" });

beforeEach(() => {
  listingsService.getListings.mockResolvedValue({ listings: LISTINGS, pagination: { total: 7 } });
  ordersService.getMyOrders.mockImplementation(({ status }) =>
    Promise.resolve(status === "PENDING" ? { orders: [ORDERS[0]], pagination: { total: 2 } } : { orders: ORDERS }),
  );
  barterService.getBarterRequests.mockResolvedValue({ barterRequests: OFFERS });
  barterService.updateBarterStatus.mockResolvedValue({});
  agentsService.getAllAgents.mockResolvedValue({ agents: [], pagination: { total: 0, page: 1, totalPages: 1 } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

test("greets the farmer once the figures load", async () => {
  renderDashboard();
  expect(screen.queryByRole("heading", { name: /Welcome back/ })).not.toBeInTheDocument();
  await loaded();
  expect(screen.getByRole("heading", { name: "Welcome back, Ama Mensah!" })).toBeInTheDocument();
});

test("shows the real counts, each a link named by what it counts", async () => {
  const user = renderDashboard();
  await loaded();
  expect(screen.getByRole("link", { name: /Active listings\s*7/ })).toHaveAttribute("href", "/farmer/inventory");
  expect(screen.getByRole("link", { name: /Orders to handle\s*2/ })).toHaveAttribute("href", "/orders?status=PENDING");
  await user.click(screen.getByRole("link", { name: /Offers waiting\s*1/ }));
  expect(screen.getByTestId("location")).toHaveTextContent("/farmer/proposals");
});

test.each([
  ["Add a product", "/farmer/inventory/add-product"],
  ["Open your ledger", "/farmer/ledger"],
  ["Help centre", "/support"],
  ["See all activity", "/activity"],
])("%s is a link to %s", async (name, path) => {
  renderDashboard();
  await loaded();
  expect(screen.getAllByRole("link", { name: new RegExp(name) })[0]).toHaveAttribute("href", path);
});

test("lists active listings with stock, price in cedis and how much is left", async () => {
  renderDashboard();
  await loaded();
  const panel = screen.getByRole("region", { name: "Active listings" });
  const wheat = within(panel).getByText("Wheat grain").closest("li");
  expect(wheat).toHaveTextContent("80 kg");
  expect(wheat).toHaveTextContent("GH₵");
  expect(wheat).toHaveTextContent("Plenty left");
  expect(within(panel).getByText("Soy beans").closest("li")).toHaveTextContent("Running low");
  expect(within(panel).getByRole("link", { name: "See all" })).toHaveAttribute("href", "/farmer/inventory");
});

test("with no listings, offers a way to add one", async () => {
  listingsService.getListings.mockResolvedValue({ listings: [], pagination: { total: 0 } });
  renderDashboard();
  await loaded();
  const panel = screen.getByRole("region", { name: "Active listings" });
  expect(panel).toHaveTextContent("You have no active listings.");
  expect(within(panel).getByRole("link", { name: "Add a product" })).toHaveAttribute("href", "/farmer/inventory/add-product");
});

test("recent orders show their real status and open the order", async () => {
  renderDashboard();
  await loaded();
  const panel = screen.getByRole("region", { name: "Recent orders" });
  expect(within(panel).getByRole("link", { name: /New order/ })).toHaveAttribute("href", "/orders/abcdef123456");
  expect(within(panel).getByRole("link", { name: /Order delivered/ })).toHaveAttribute("href", "/orders/987654fedcba");
});

test("with no orders, says where they will appear", async () => {
  ordersService.getMyOrders.mockResolvedValue({ orders: [], pagination: { total: 0 } });
  renderDashboard();
  await loaded();
  expect(screen.getByRole("region", { name: "Recent orders" })).toHaveTextContent("No orders yet.");
});

test("an offer says who offers what for which listing", async () => {
  renderDashboard();
  await loaded();
  expect(offers()).toHaveTextContent("1 waiting");
  const card = within(offers()).getByRole("listitem");
  expect(card).toHaveTextContent("Kofi Boateng");
  expect(card).toHaveTextContent("for your Wheat grain");
  expect(card).toHaveTextContent("5 Dec 2026");
  expect(card).toHaveTextContent("Trade maize for wheat");
  expect(within(offers()).getByRole("link", { name: "See all" })).toHaveAttribute("href", "/farmer/proposals");
});

test("rejecting asks first, and keeping it changes nothing", async () => {
  const user = renderDashboard();
  await loaded();
  await user.click(within(offers()).getByRole("button", { name: "Reject" }));
  const confirm = screen.getByRole("alertdialog", { name: "Reject this proposal?" });
  await user.click(within(confirm).getByRole("button", { name: "Keep it" }));
  expect(barterService.updateBarterStatus).not.toHaveBeenCalled();
  expect(offers()).toHaveTextContent("Kofi Boateng");
});

test("confirming a rejection takes the offer away and says so", async () => {
  const user = renderDashboard();
  await loaded();
  await user.click(within(offers()).getByRole("button", { name: "Reject" }));
  await user.click(screen.getByRole("button", { name: "Reject proposal" }));
  expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
  expect(await screen.findByRole("status")).toHaveTextContent("You rejected Kofi Boateng's proposal.");
  expect(offers()).toHaveTextContent("No offers are waiting for your reply.");
});

test("accepting from the offer's details asks first", async () => {
  const user = renderDashboard();
  await loaded();
  await user.click(within(offers()).getByRole("button", { name: "View offer" }));
  const details = screen.getByRole("dialog");
  await user.click(within(details).getByRole("button", { name: "Accept" }));
  await user.click(screen.getByRole("button", { name: "Accept trade" }));
  expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
  expect(await screen.findByRole("status")).toHaveTextContent("You accepted Kofi Boateng's proposal.");
});

test("a failed answer stays on its card and says why", async () => {
  barterService.updateBarterStatus.mockRejectedValue({ status: 400, message: "This barter request has already been resolved" });
  const user = renderDashboard();
  await loaded();
  await user.click(within(offers()).getByRole("button", { name: "Reject" }));
  await user.click(screen.getByRole("button", { name: "Reject proposal" }));
  expect(await within(offers()).findByRole("alert")).toHaveTextContent("This barter request has already been resolved");
  expect(offers()).toHaveTextContent("1 waiting");
});

test("the success notice fades on its own", async () => {
  const user = renderDashboard();
  await loaded();
  vi.useFakeTimers({ shouldAdvanceTime: true });
  await user.click(within(offers()).getByRole("button", { name: "Reject" }));
  await user.click(screen.getByRole("button", { name: "Reject proposal" }));
  await screen.findByRole("status");
  act(() => vi.advanceTimersByTime(8100));
  expect(screen.queryByText("You rejected Kofi Boateng's proposal.")).not.toBeInTheDocument();
});

test("a failed load says so and can be tried again", async () => {
  listingsService.getListings.mockRejectedValueOnce(new Error("offline"));
  const user = renderDashboard();
  const alert = await screen.findByRole("alert");
  await user.click(within(alert).getByRole("button", { name: "Try again" }));
  await loaded();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("agents load only when the farmer asks for one", async () => {
  const user = renderDashboard();
  await loaded();
  expect(agentsService.getAllAgents).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Find a field agent" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await waitFor(() => expect(agentsService.getAllAgents).toHaveBeenCalled());
});
