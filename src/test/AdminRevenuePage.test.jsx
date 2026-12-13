/**
 * Acceptance tests for the admin's revenue report: the paged table of
 * every order, filtered by status.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import AdminRevenue from "@/pages/AdminRevenue";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  adminService: { getAllOrders: vi.fn() },
}));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const order = (id, status, totalPrice, createdAt = "2026-12-06T12:00:00Z") => ({
  id,
  status,
  totalPrice: String(totalPrice),
  createdAt,
  buyer: { id: "b1", fullName: "Kofi Boateng", email: "kofi@example.test" },
  items: [{ listing: { id: "l1", title: "Tomatoes" } }],
});

const ORDERS = [
  order("ord_1", "DELIVERED", 1200),
  order("ord_2", "PENDING", 90.5, "2026-11-20T12:00:00Z"),
  order("ord_3", "CANCELLED", 45),
];

const reply = (orders, pagination) => ({ orders, pagination });

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminRevenue />
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("heading", { level: 1, name: "Revenue Reports" });
const bodyRows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
const cells = (row) => within(row).getAllByRole("cell").map((cell) => cell.textContent);
const lastQuery = () => adminService.getAllOrders.mock.calls.at(-1)[0];

beforeEach(() => {
  adminService.getAllOrders.mockResolvedValue(reply(ORDERS, { total: 45, page: 1, limit: 20, totalPages: 3 }));
});

afterEach(() => {
  vi.clearAllMocks();
});

test("shows a placeholder, then every order with its status, amount and date", async () => {
  renderPage();
  expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  await loaded();

  expect(adminService.getAllOrders).toHaveBeenCalledWith({ status: undefined, page: 1, limit: 20 });
  expect(cells(bodyRows()[0])).toEqual(["ord_1", "DELIVERED", "₵1,200.00", new Date("2026-12-06T12:00:00Z").toLocaleDateString()]);
  expect(cells(bodyRows()[1])).toEqual(["ord_2", "PENDING", "₵90.50", new Date("2026-11-20T12:00:00Z").toLocaleDateString()]);
  expect(screen.getByText(/Page 1 of 3/)).toHaveTextContent("Page 1 of 3 • Total 45");
});

test("moves between pages", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

  adminService.getAllOrders.mockResolvedValue(reply(ORDERS, { total: 45, page: 2, limit: 20, totalPages: 3 }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  await loaded();

  expect(lastQuery()).toEqual({ status: undefined, page: 2, limit: 20 });
  expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument();

  adminService.getAllOrders.mockResolvedValue(reply(ORDERS, { total: 45, page: 1, limit: 20, totalPages: 3 }));
  await user.click(screen.getByRole("button", { name: "Previous" }));
  await loaded();
  expect(lastQuery()).toEqual({ status: undefined, page: 1, limit: 20 });
});

test("the last page can't go further", async () => {
  adminService.getAllOrders.mockResolvedValue(reply(ORDERS, { total: 3, page: 1, limit: 20, totalPages: 1 }));
  renderPage();
  await loaded();

  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});

test("changing the page size starts again from page 1", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await loaded();

  await user.selectOptions(screen.getByRole("combobox"), "50 per page");
  await loaded();

  expect(lastQuery()).toEqual({ status: undefined, page: 1, limit: 50 });
});

test("filters by the status typed", async () => {
  renderPage();
  await loaded();

  fireEvent.change(screen.getByPlaceholderText("Filter by status"), { target: { value: "DELIVERED" } });
  await loaded();

  expect(lastQuery()).toEqual({ status: "DELIVERED", page: 1, limit: 20 });
});

test("says when there are no orders", async () => {
  adminService.getAllOrders.mockResolvedValue(reply([], { total: 0, page: 1, limit: 20, totalPages: 0 }));
  renderPage();
  await loaded();

  expect(screen.getByText("No orders found.")).toBeInTheDocument();
});

test("shows why the orders couldn't be loaded", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  adminService.getAllOrders.mockRejectedValue(new Error("Internal server error"));
  renderPage();
  await loaded();

  expect(screen.getByText("Internal server error")).toBeInTheDocument();
  expect(screen.getByText("No orders found.")).toBeInTheDocument();
  console.error.mockRestore();
});

test("reads orders from the other reply shapes", async () => {
  adminService.getAllOrders.mockResolvedValue({ data: { items: [{ _id: "x9", status: "CONFIRMED", total: 10 }] } });
  renderPage();
  await loaded();

  expect(cells(bodyRows()[0])).toEqual(["x9", "CONFIRMED", "₵10.00", "-"]);
  expect(screen.getByText(/Page 1 of 1/)).toHaveTextContent("Page 1 of 1 • Total 1");
});
