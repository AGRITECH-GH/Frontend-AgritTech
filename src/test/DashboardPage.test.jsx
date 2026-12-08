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
  { id: "l1", title: "Wheat Grain", quantity: 100, quantityAvailable: 80, unit: "KG", pricePerUnit: 120, ...mine },
  { id: "l2", title: "Yellow Corn", quantity: 100, quantityAvailable: 50, unit: "BAG", pricePerUnit: 98, ...mine },
  { id: "l3", title: "Soy Beans", quantity: 100, quantityAvailable: 10, pricePerUnit: 110, ...mine },
];

const ORDERS = [
  { id: "abcdef123456", totalPrice: 250, createdAt: "2026-12-01T10:00:00Z" },
  { id: "987654fedcba", totalPrice: 90, createdAt: "2026-11-28T10:00:00Z" },
];

const OFFERS = [
  {
    id: "b1",
    status: "PENDING",
    message: "Trade maize for wheat",
    offeredQuantity: 20,
    requester: { fullName: "Kofi Boateng" },
    targetListing: { id: "l1", title: "Wheat Grain", ...mine },
    offeredListing: { id: "o1", title: "Maize" },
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

const loaded = () => screen.findByRole("heading", { name: "Welcome back, Ama Mensah!" });

beforeEach(() => {
  listingsService.getListings.mockResolvedValue({ listings: LISTINGS });
  ordersService.getMyOrders.mockResolvedValue({ orders: ORDERS });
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
  expect(screen.getByText("Here's what is happening on your farm today.")).toBeInTheDocument();
});

test("shows the farmer's figures, each opening its page", async () => {
  const user = renderDashboard();
  await loaded();

  expect(screen.getByRole("button", { name: "View Active Listings details" })).toHaveTextContent("3 Products");
  expect(screen.getByRole("button", { name: "View Total Orders details" })).toHaveTextContent("2 Orders");
  expect(screen.getByRole("button", { name: "View Barter Offers details" })).toHaveTextContent("1 Pending");

  await user.click(screen.getByRole("button", { name: "View Total Orders details" }));
  expect(screen.getByTestId("location")).toHaveTextContent("/orders?status=PENDING");
});

test.each([
  ["View Active Listings details", "/farmer/inventory"],
  ["View Barter Offers details", "/farmer/proposals"],
  [/Add New Product/, "/farmer/inventory/add-product"],
  [/View Ledger/, "/farmer/ledger"],
  ["View All", "/farmer/inventory"],
  ["View Full History", "/activity"],
])("%s opens %s", async (name, path) => {
  const user = renderDashboard();
  await loaded();
  await user.click(screen.getByRole("button", { name }));
  expect(screen.getByTestId("location")).toHaveTextContent(path);
});

test("lists the farmer's products with stock, price and how much is left", async () => {
  renderDashboard();
  await loaded();
  const wheat = screen.getByText("Wheat Grain").closest(".grid");
  expect(wheat).toHaveTextContent("80 KG");
  expect(wheat).toHaveTextContent("₵120.00");
  expect(wheat).toHaveTextContent("Stable");
  expect(screen.getByText("Yellow Corn").closest(".grid")).toHaveTextContent("Medium");
  expect(screen.getByText("Soy Beans").closest(".grid")).toHaveTextContent("Low");
});

test("shows recent orders as activity", async () => {
  renderDashboard();
  await loaded();
  expect(screen.getAllByText("Order Confirmed")).toHaveLength(2);
  expect(screen.getByText("Order #abcdef12 - 250 GHS")).toBeInTheDocument();
});

test("lists pending barter offers and can decline one", async () => {
  const user = renderDashboard();
  await loaded();
  expect(screen.getByText("1 NEW")).toBeInTheDocument();
  expect(screen.getByText("Trade maize for wheat")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Decline" }));
  expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
  expect(await screen.findByText("Barter request rejected successfully.")).toBeInTheDocument();
  expect(screen.getByText("No pending offers.")).toBeInTheDocument();
});

test("reviewing an offer opens its details, where it can be accepted", async () => {
  const user = renderDashboard();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Review" }));

  const dialog = screen.getByRole("dialog", { name: "Trade Details" });
  expect(within(dialog).getByText("From Kofi Boateng")).toBeInTheDocument();
  await user.click(within(dialog).getByRole("button", { name: "Accept" }));

  expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
  expect(await screen.findByText("Barter request accepted successfully.")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 2000 });
  expect(screen.getByText("No pending offers.")).toBeInTheDocument();
});

test("a failed accept stays open and says why", async () => {
  barterService.updateBarterStatus.mockRejectedValue(new Error("This barter request has already been resolved"));
  const user = renderDashboard();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Review" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Accept" }));

  expect(await within(screen.getByRole("dialog")).findByRole("alert")).toHaveTextContent(
    "This barter request has already been resolved",
  );
  expect(screen.getByText("1 NEW")).toBeInTheDocument();
});

test("the notice clears itself after a few seconds", async () => {
  const user = renderDashboard();
  await loaded();
  vi.useFakeTimers({ shouldAdvanceTime: true });
  await user.click(screen.getByRole("button", { name: "Decline" }));
  expect(await screen.findByText("Barter request rejected successfully.")).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(3100));
  expect(screen.queryByText("Barter request rejected successfully.")).not.toBeInTheDocument();
});

test("Call Agent opens the agent request", async () => {
  const user = renderDashboard();
  await loaded();
  await user.click(screen.getByRole("button", { name: /Call Agent/ }));
  expect(screen.getByRole("dialog", { name: "Request a Field Agent" })).toBeInTheDocument();
  await waitFor(() => expect(agentsService.getAllAgents).toHaveBeenCalled());
});
