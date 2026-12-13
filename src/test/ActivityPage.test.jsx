/**
 * Acceptance tests for the farmer's activity history: their orders and
 * barter offers in one list, newest first, each opening the page that
 * handles it.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { barterService, ordersService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import Activity from "@/pages/Activity";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  ordersService: { getMyOrders: vi.fn() },
  barterService: { getBarterRequests: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({
  default: () => <nav />,
}));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const order = (id, status, totalPrice, createdAt, buyer = "Kofi Boateng") => ({
  id,
  status,
  totalPrice: String(totalPrice),
  createdAt,
  buyer: buyer ? { id: "b9", fullName: buyer } : undefined,
});

const ORDERS = [
  order("cmord0001aaaa1111", "DELIVERED", 1200, "2026-12-06T10:00:00Z"),
  order("cmord0002bbbb2222", "PENDING", 90.5, "2026-12-01T10:00:00Z", null),
];

const BARTERS = [
  {
    id: "b1",
    status: "PENDING",
    message: "Two bags of maize for yams",
    offeredDescription: "Maize",
    createdAt: "2026-12-08T10:00:00Z",
    requester: { id: "u2", fullName: "Yaw Darko" },
    targetListing: {
      id: "l1",
      title: "Yams",
      seller: { id: "f1", fullName: "Ama Mensah" },
    },
  },
  {
    id: "b2",
    status: "ACCEPTED",
    createdAt: "2026-11-20T10:00:00Z",
    agreedAt: "2026-12-04T10:00:00Z",
    requester: { id: "f1", fullName: "Ama Mensah" },
    offeredListing: { id: "l9", title: "Cassava" },
    targetListing: {
      id: "l2",
      title: "Okra",
      seller: { id: "u3", fullName: "Kwame Asante" },
    },
  },
  {
    id: "b3",
    status: "REJECTED",
    createdAt: "2026-11-30T10:00:00Z",
    requester: { id: "u4", fullName: "Abena Sarpong" },
    targetListing: {
      id: "l3",
      title: "Plantain",
      seller: { id: "f1", fullName: "Ama Mensah" },
    },
  },
];

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/activity"]}>
      <Routes>
        <Route path="/activity" element={<Activity />} />
        <Route path="/farmer/dashboard" element={<p>Dashboard page</p>} />
        <Route path="/orders/:id" element={<p>Order page</p>} />
        <Route path="/farmer/proposals" element={<p>Proposals page</p>} />
      </Routes>
    </MemoryRouter>,
  );

const rows = () => screen.queryAllByRole("listitem");
const titles = () => rows().map((row) => row.querySelector("p").textContent);
const loaded = () => screen.findAllByRole("listitem");
const ordersReply = (
  orders,
  pagination = { total: orders.length, page: 1, totalPages: 1 },
) => ({ orders, pagination });

beforeEach(() => {
  useAuth.mockReturnValue({ user: { id: "f1", role: "FARMER" } });
  ordersService.getMyOrders.mockResolvedValue(ordersReply(ORDERS));
  barterService.getBarterRequests.mockResolvedValue({
    barterRequests: BARTERS,
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.clearAllMocks();
  console.error.mockRestore?.();
});

test("shows a placeholder, then orders and barter offers together, newest first", async () => {
  renderPage();
  expect(
    screen.getByRole("heading", { level: 1, name: "Activity history" }),
  ).toBeInTheDocument();
  expect(rows()).toHaveLength(0);
  await loaded();

  expect(ordersService.getMyOrders).toHaveBeenCalledWith({
    page: 1,
    limit: 20,
  });
  expect(titles()).toEqual([
    "Barter offer",
    "Order delivered",
    "Barter accepted",
    "New order",
    "Barter declined",
  ]);
});

test("orders show their number, amount, buyer and status", async () => {
  renderPage();
  await loaded();

  expect(
    screen.getByText("#AAAA1111 · GH₵1,200.00 from Kofi Boateng"),
  ).toBeInTheDocument();
  expect(screen.getByText("#BBBB2222 · GH₵90.50")).toBeInTheDocument();
});

test("barter offers say who offered what, from the farmer's side", async () => {
  renderPage();
  await loaded();

  expect(
    screen.getByText("Yaw Darko offered Maize for your Yams"),
  ).toBeInTheDocument();
  expect(screen.getByText("“Two bags of maize for yams”")).toBeInTheDocument();
  expect(
    screen.getByText("You offered Cassava for Kwame Asante's Okra"),
  ).toBeInTheDocument();
  expect(
    screen.getByText("Abena Sarpong offered a trade for your Plantain"),
  ).toBeInTheDocument();
});

test("dates read like the rest of the app, and an accepted offer is dated when it was agreed", async () => {
  renderPage();
  await loaded();

  const accepted = rows().find((row) =>
    row.textContent.includes("Barter accepted"),
  );
  expect(accepted).toHaveTextContent("4 Dec 2026");
  expect(rows()[1]).toHaveTextContent("6 Dec 2026");
});

test("each row opens the page that handles it", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  const links = screen
    .getAllByRole("link")
    .filter((link) => link.closest("li"));
  expect(links[1]).toHaveAttribute("href", "/orders/cmord0001aaaa1111");
  expect(links[0]).toHaveAttribute("href", "/farmer/proposals");

  await user.click(links[1]);
  expect(screen.getByText("Order page")).toBeInTheDocument();
});

test("the filters count each kind and narrow the list", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  expect(
    screen.queryByRole("button", { name: /^Payments/ }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Orders/ })).toHaveTextContent(
    "Orders2",
  );
  expect(screen.getByRole("button", { name: /^Barter/ })).toHaveTextContent(
    "Barter3",
  );

  await user.click(screen.getByRole("button", { name: /^Orders/ }));
  expect(screen.getByRole("button", { name: /^Orders/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(titles()).toEqual(["Order delivered", "New order"]);

  await user.click(screen.getByRole("button", { name: /^Barter/ }));
  expect(titles()).toEqual([
    "Barter offer",
    "Barter accepted",
    "Barter declined",
  ]);
});

test("loads older orders on request, holding back older barter offers until then", async () => {
  const user = userEvent.setup();
  ordersService.getMyOrders.mockResolvedValueOnce(
    ordersReply(ORDERS, { total: 3, page: 1, totalPages: 2 }),
  );
  renderPage();
  await loaded();

  expect(screen.getByRole("button", { name: /^Orders/ })).toHaveTextContent(
    "Orders3",
  );
  expect(titles()).not.toContain("Barter declined");

  ordersService.getMyOrders.mockResolvedValueOnce(
    ordersReply(
      [order("cmord0003cccc3333", "CANCELLED", 45, "2026-11-25T10:00:00Z")],
      { total: 3, page: 2, totalPages: 2 },
    ),
  );
  await user.click(screen.getByRole("button", { name: "Load older orders" }));

  expect(await screen.findByText("Order cancelled")).toBeInTheDocument();
  expect(ordersService.getMyOrders).toHaveBeenLastCalledWith({
    page: 2,
    limit: 20,
  });
  expect(titles().slice(-2)).toEqual(["Barter declined", "Order cancelled"]);
  expect(
    screen.queryByRole("button", { name: "Load older orders" }),
  ).not.toBeInTheDocument();
});

test("says when older orders couldn't be loaded", async () => {
  const user = userEvent.setup();
  ordersService.getMyOrders.mockResolvedValueOnce(
    ordersReply(ORDERS, { total: 3, page: 1, totalPages: 2 }),
  );
  renderPage();
  await loaded();

  ordersService.getMyOrders.mockRejectedValueOnce(new Error("down"));
  await user.click(screen.getByRole("button", { name: "Load older orders" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "We couldn't load more orders. Try again.",
  );
  expect(rows()).toHaveLength(4);
});

test("says which source couldn't be loaded and still shows the other", async () => {
  const user = userEvent.setup();
  barterService.getBarterRequests.mockRejectedValueOnce(new Error("down"));
  renderPage();
  await loaded();

  expect(titles()).toEqual(["Order delivered", "New order"]);
  const note = screen.getByText(
    "Your barter offers couldn't be loaded, so only orders are shown.",
  );
  expect(screen.getByRole("button", { name: /^Barter/ })).toHaveTextContent(
    /^Barter$/,
  );

  await user.click(
    within(note.parentElement).getByRole("button", { name: "Try again" }),
  );
  expect(await screen.findByText("Barter offer")).toBeInTheDocument();
  expect(screen.queryByText(/couldn't be loaded/)).not.toBeInTheDocument();
});

test("explains plainly when nothing could be loaded and tries again", async () => {
  const user = userEvent.setup();
  ordersService.getMyOrders.mockRejectedValueOnce(new Error("down"));
  barterService.getBarterRequests.mockRejectedValueOnce(new Error("down"));
  renderPage();

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent(
    "We couldn't load your activity. Check your connection and try again.",
  );

  await user.click(within(alert).getByRole("button", { name: "Try again" }));
  await loaded();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("says when there is no activity yet", async () => {
  const user = userEvent.setup();
  ordersService.getMyOrders.mockResolvedValue(ordersReply([]));
  barterService.getBarterRequests.mockResolvedValue([]);
  renderPage();

  expect(
    await screen.findByText(
      "No activity yet. Your orders and barter offers will show here.",
    ),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /^Barter/ }));
  expect(screen.getByText("No barter offers yet.")).toBeInTheDocument();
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

  expect(titles()).toEqual(["Barter offer", "New order"]);
  expect(screen.getByText("#X1 · GH₵5.00")).toBeInTheDocument();
  expect(
    screen.getByText("Someone offered a trade for a listing"),
  ).toBeInTheDocument();
});

test("Back goes to the dashboard", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(screen.getByRole("link", { name: "Back to dashboard" }));
  expect(screen.getByText("Dashboard page")).toBeInTheDocument();
});
