/**
 * Acceptance tests for the farmer's activity history: their orders and
 * barter offers in one list, newest first, filtered by kind.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { barterService, ordersService } from "@/lib";
import Activity from "@/pages/Activity";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  ordersService: { getMyOrders: vi.fn() },
  barterService: { getBarterRequests: vi.fn() },
}));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({
  default: () => <nav />,
}));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const ORDERS = [
  {
    id: "cmord0001aaaa",
    totalPrice: "1200",
    createdAt: "2026-12-06T10:00:00Z",
  },
  {
    id: "cmord0002bbbb",
    totalPrice: "90.5",
    createdAt: "2026-12-01T10:00:00Z",
  },
];
const BARTERS = [
  {
    id: "b1",
    status: "PENDING",
    message: "Two bags of maize for yams",
    createdAt: "2026-12-08T10:00:00Z",
  },
  {
    id: "b2",
    status: "accepted",
    offeredDescription: "Cassava",
    createdAt: "2026-12-04T10:00:00Z",
  },
  { id: "b3", status: "REJECTED", createdAt: "2026-11-30T10:00:00Z" },
  {
    id: "b4",
    status: "CANCELLED",
    description: "Okra",
    createdAt: "2026-11-29T10:00:00Z",
  },
];

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/dashboard", "/activity"]} initialIndex={1}>
      <Routes>
        <Route path="/activity" element={<Activity />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

const titles = () =>
  screen
    .queryAllByText(
      /^(Order Confirmed|Barter (Request|Accepted|Declined|Cancelled))$/,
    )
    .map((el) => el.textContent);
const loaded = () => screen.findAllByText(/Order Confirmed|Barter/);

beforeEach(() => {
  ordersService.getMyOrders.mockResolvedValue({ orders: ORDERS });
  barterService.getBarterRequests.mockResolvedValue({
    barterRequests: BARTERS,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

test("shows a placeholder, then orders and barter offers together, newest first", async () => {
  renderPage();
  expect(
    screen.getByRole("heading", { level: 1, name: "Activity History" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("Order Confirmed")).not.toBeInTheDocument();
  await loaded();

  expect(ordersService.getMyOrders).toHaveBeenCalledWith({ limit: 50 });
  expect(barterService.getBarterRequests).toHaveBeenCalledWith({ limit: 50 });
  expect(titles()).toEqual([
    "Barter Request",
    "Order Confirmed",
    "Barter Accepted",
    "Order Confirmed",
    "Barter Declined",
    "Barter Cancelled",
  ]);
});

test("each entry shows what happened and when", async () => {
  renderPage();
  await loaded();

  expect(screen.getByText("Order #CMORD000 · ₵1200.00")).toBeInTheDocument();
  expect(screen.getByText("Order #CMORD000 · ₵90.50")).toBeInTheDocument();
  expect(screen.getByText("Two bags of maize for yams")).toBeInTheDocument();
  expect(screen.getByText("Cassava")).toBeInTheDocument();
  expect(screen.getByText("Barter exchange proposal")).toBeInTheDocument();
  expect(screen.getByText("Okra")).toBeInTheDocument();

  const when = new Date("2026-12-06T10:00:00Z");
  const date = when.toLocaleDateString("en-GH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const time = when.toLocaleTimeString("en-GH", {
    hour: "2-digit",
    minute: "2-digit",
  });
  expect(screen.getAllByText(date).length).toBeGreaterThan(0);
  expect(screen.getAllByText(time).length).toBeGreaterThan(0);
});

test("the filters count each kind and narrow the list", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  expect(screen.getByRole("button", { name: /^Orders/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Payments/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Barter/ })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /^Orders/ }));
  expect(titles()).toEqual(["Order Confirmed", "Order Confirmed"]);

  await user.click(screen.getByRole("button", { name: /^Barter/ }));
  expect(titles()).toHaveLength(4);
  expect(titles()).not.toContain("Order Confirmed");

  await user.click(screen.getByRole("button", { name: /^Payments/ }));
  expect(
    screen.getByText("No activity found for this filter."),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "All" }));
  expect(titles()).toHaveLength(6);
});

test("still shows the orders when the barter offers can't be loaded", async () => {
  barterService.getBarterRequests.mockRejectedValue(new Error("down"));
  renderPage();
  await loaded();

  expect(titles()).toEqual(["Order Confirmed", "Order Confirmed"]);
});

test("says so when nothing could be loaded", async () => {
  ordersService.getMyOrders.mockRejectedValue(new Error("down"));
  barterService.getBarterRequests.mockRejectedValue(new Error("down"));
  renderPage();

  expect(
    await screen.findByText("Failed to load activity history."),
  ).toBeInTheDocument();
});

test("says when there is no activity yet", async () => {
  ordersService.getMyOrders.mockResolvedValue({ orders: [] });
  barterService.getBarterRequests.mockResolvedValue([]);
  renderPage();

  expect(await screen.findByText("No activity found.")).toBeInTheDocument();
});

test("reads the other reply shapes", async () => {
  ordersService.getMyOrders.mockResolvedValue({
    data: [{ id: "x1", totalAmount: 5, createdAt: "2026-12-02T10:00:00Z" }],
  });
  barterService.getBarterRequests.mockResolvedValue({
    data: { requests: [{ id: "y1", createdAt: "2026-12-03T10:00:00Z" }] },
  });
  renderPage();
  await loaded();

  expect(titles()).toEqual(["Barter Request", "Order Confirmed"]);
  expect(screen.getByText("Order #X1 · ₵5.00")).toBeInTheDocument();
});

test("Back returns to the previous page", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByText("Dashboard page")).toBeInTheDocument();
});
