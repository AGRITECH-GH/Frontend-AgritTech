/**
 * Acceptance tests for the admin's orders report: the paged table of
 * every order on the platform, filtered by status.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import AdminRevenue from "@/pages/AdminRevenue";
import { readOrderPagination } from "@/lib/adminOrders";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  adminService: { getAllOrders: vi.fn() },
}));
vi.mock("@/components/admin/AdminLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

const order = (
  id,
  status,
  totalPrice,
  createdAt = "2026-12-06T12:00:00Z",
  items = [{ listing: { id: "l1", title: "Tomatoes" } }],
) => ({
  id,
  status,
  totalPrice: String(totalPrice),
  createdAt,
  buyer: { id: "b1", fullName: "Kofi Boateng", email: "kofi@example.test" },
  items,
});

const ORDERS = [
  order("cmorder0000abcd1234", "DELIVERED", 1200),
  order("cmorder0000efgh5678", "PENDING", 90.5, "2026-11-20T12:00:00Z", [
    { listing: { id: "l1", title: "Tomatoes" } },
    { listing: { id: "l2", title: "Yams" } },
    { listing: { id: "l3", title: "Okra" } },
  ]),
  order("cmorder0000ijkl9012", "CANCELLED", 45),
];

const reply = (orders, pagination) => ({ orders, pagination });

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminRevenue />
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("table");
const settled = () =>
  waitFor(() =>
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "false"),
  );
const bodyRows = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);
const cells = (row) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);
const lastQuery = () => adminService.getAllOrders.mock.calls.at(-1)[0];

beforeEach(() => {
  adminService.getAllOrders.mockResolvedValue(
    reply(ORDERS, { total: 45, page: 1, limit: 20, totalPages: 3 }),
  );
});

afterEach(() => {
  vi.clearAllMocks();
});

test("is titled Orders and says revenue totals aren't available yet", async () => {
  renderPage();
  expect(
    screen.getByRole("heading", { level: 1, name: "Orders" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Revenue totals aren't available yet/),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("status", { name: "Loading orders" }),
  ).toBeInTheDocument();
  await loaded();
});

test("shows each order's number, buyer, items, amount, status and date", async () => {
  renderPage();
  await loaded();

  expect(adminService.getAllOrders).toHaveBeenCalledWith({
    status: undefined,
    page: 1,
    limit: 20,
  });
  expect(cells(bodyRows()[0])).toEqual([
    "#ABCD1234",
    "Kofi Boatengkofi@example.test",
    "Tomatoes",
    "GH₵1,200.00",
    "Delivered",
    "6 Dec 2026",
  ]);
  expect(cells(bodyRows()[1])).toEqual([
    "#EFGH5678",
    "Kofi Boatengkofi@example.test",
    "Tomatoes + 2 more",
    "GH₵90.50",
    "Pending",
    "20 Nov 2026",
  ]);
  expect(screen.getByText(/Page 1 of 3/)).toHaveTextContent(
    "Page 1 of 3 • Total 45",
  );
});

test("each order number opens that order", async () => {
  renderPage();
  await loaded();

  expect(screen.getByRole("link", { name: "#ABCD1234" })).toHaveAttribute(
    "href",
    "/orders/cmorder0000abcd1234",
  );
});

test("moves between pages, keeping the table while the next one loads", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

  let finish;
  adminService.getAllOrders.mockReturnValue(
    new Promise((resolve) => (finish = resolve)),
  );
  await user.click(screen.getByRole("button", { name: "Next" }));

  expect(lastQuery()).toEqual({ status: undefined, page: 2, limit: 20 });
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  expect(bodyRows()).toHaveLength(3);

  finish(reply(ORDERS, { total: 45, page: 2, limit: 20, totalPages: 3 }));
  await settled();
  expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument();

  adminService.getAllOrders.mockResolvedValue(
    reply(ORDERS, { total: 45, page: 1, limit: 20, totalPages: 3 }),
  );
  await user.click(screen.getByRole("button", { name: "Previous" }));
  await settled();
  expect(lastQuery()).toEqual({ status: undefined, page: 1, limit: 20 });
});

test("one page of orders needs no Previous or Next", async () => {
  adminService.getAllOrders.mockResolvedValue(
    reply(ORDERS, { total: 3, page: 1, limit: 20, totalPages: 1 }),
  );
  renderPage();
  await loaded();

  expect(
    screen.queryByRole("button", { name: "Next" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Previous" }),
  ).not.toBeInTheDocument();
});

test("changing the page size starts again from page 1", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await settled();

  await user.selectOptions(screen.getByLabelText("Per page"), "50");
  await settled();

  expect(lastQuery()).toEqual({ status: undefined, page: 1, limit: 50 });
});

test("filters by a status picked from the list, at once and from page 1", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await settled();

  const status = screen.getByLabelText("Status");
  expect(
    within(status)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual([
    "All statuses",
    "Pending",
    "Confirmed",
    "Dispatched",
    "Delivered",
    "Cancelled",
  ]);

  await user.selectOptions(status, "Delivered");
  await settled();

  expect(lastQuery()).toEqual({ status: "DELIVERED", page: 1, limit: 20 });
  expect(
    screen.queryByRole("button", { name: "Apply" }),
  ).not.toBeInTheDocument();
});

test("says when there are no orders, on page 1 of 1", async () => {
  adminService.getAllOrders.mockResolvedValue(
    reply([], { total: 0, page: 1, limit: 20, totalPages: 0 }),
  );
  renderPage();
  await loaded();

  expect(screen.getByText("No orders found.")).toBeInTheDocument();
  expect(screen.getByText(/Page 1 of 1/)).toHaveTextContent(
    "Page 1 of 1 • Total 0",
  );
});

test("explains a failed load plainly and tries again", async () => {
  const user = userEvent.setup();
  vi.spyOn(console, "error").mockImplementation(() => {});
  adminService.getAllOrders.mockRejectedValue(
    new Error("Internal server error"),
  );
  renderPage();

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent(
    "We couldn't load the orders. Check your connection and try again.",
  );
  expect(screen.queryByText("Internal server error")).not.toBeInTheDocument();
  expect(screen.queryByText("No orders found.")).not.toBeInTheDocument();

  adminService.getAllOrders.mockResolvedValue(
    reply(ORDERS, { total: 3, page: 1, limit: 20, totalPages: 1 }),
  );
  await user.click(within(alert).getByRole("button", { name: "Try again" }));

  await loaded();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(bodyRows()).toHaveLength(3);
  console.error.mockRestore();
});

test("reads orders from the other reply shapes", async () => {
  adminService.getAllOrders.mockResolvedValue({
    data: { items: [{ _id: "x9", status: "CONFIRMED", total: 10 }] },
  });
  renderPage();
  await loaded();

  expect(cells(bodyRows()[0])).toEqual([
    "#X9",
    "—",
    "—",
    "GH₵10.00",
    "Confirmed",
    "—",
  ]);
  expect(screen.getByText(/Page 1 of 1/)).toHaveTextContent(
    "Page 1 of 1 • Total 1",
  );
});

test("a reply without a page count still has at least one page", () => {
  expect(readOrderPagination({}, 1, 20, 0).totalPages).toBe(1);
  expect(
    readOrderPagination({ pagination: { total: 41, limit: 20 } }, 1, 20, 0)
      .totalPages,
  ).toBe(3);
});
