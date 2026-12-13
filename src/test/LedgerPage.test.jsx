/**
 * Acceptance tests for the farmer's sales ledger: the figures at the top,
 * the searchable, filterable, paged table of orders, the sales they add up
 * to and the PDF download.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ordersService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import Ledger from "@/pages/Ledger";

const pdf = vi.hoisted(() => ({
  doc: { setFontSize: vi.fn(), setTextColor: vi.fn(), text: vi.fn(), save: vi.fn() },
  autoTable: vi.fn(),
}));

vi.mock("jspdf", () => ({ jsPDF: vi.fn(function jsPDF() { return pdf.doc; }) }));
vi.mock("jspdf-autotable", () => ({ autoTable: pdf.autoTable }));
vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  ordersService: { getMyOrders: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => <nav aria-label="site" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const ME = { id: "f1", fullName: "Ama Mensah", role: "FARMER" };

/** An order item as the API sends it. */
const item = (title, quantityOrdered, unit, totalPrice, sellerId = "f1") => ({
  quantityOrdered: String(quantityOrdered),
  totalPrice: String(totalPrice),
  listing: { id: `l-${title}`, title, unit, images: [], seller: { id: sellerId, fullName: "Seller" } },
});

const order = (id, items, { status = "DELIVERED", createdAt = "2026-12-06T12:10:00Z", payment, totalPrice } = {}) => ({
  id,
  createdAt,
  status,
  items,
  totalPrice: String(totalPrice ?? items.reduce((sum, i) => sum + Number(i.totalPrice), 0)),
  ...(payment ? { payment: { status: payment } } : {}),
});

const ORDERS = [
  order("ord_0000tomato01", [item("Tomatoes", 4, "CRATE", 1200)]),
  order("ord_00000maize02", [item("Yellow maize", 10, "KG", 90)], { status: "CONFIRMED", payment: "SUCCESS", createdAt: "2026-12-04T12:00:00Z" }),
  order("ord_0groundnut03", [item("Groundnuts", 2, "BAG", 140)], { status: "PENDING", createdAt: "2026-12-02T12:00:00Z" }),
  order("ord_000plantain4", [item("Plantain", 6, "BUNCH", 70.5)], { status: "DISPATCHED", createdAt: "2026-11-28T12:00:00Z" }),
  order("ord_0000cassava5", [item("Cassava", 10, "KG", 81)], { status: "CANCELLED", createdAt: "2026-11-20T12:00:00Z" }),
  // Shared basket: only the tomatoes and onions are this farmer's
  order(
    "ord_00000shared6",
    [item("Tomatoes", 1, "CRATE", 300), item("Onions", 2, "BAG", 50), item("Rice", 5, "KG", 400, "someone-else")],
    { status: "CONFIRMED", payment: "PENDING", createdAt: "2026-11-15T12:00:00Z" },
  ),
];

const many = (count) =>
  Array.from({ length: count }, (_, i) =>
    order(`ord_many${String(i).padStart(6, "0")}`, [item(`Lot ${i + 1}`, 1, "BAG", 10)]),
  );

const renderLedger = () =>
  render(
    <MemoryRouter>
      <Ledger />
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("heading", { level: 1, name: "Sales & Transaction Ledger" });
const bodyRows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
const rowNames = () => bodyRows().map((row) => within(row).getByRole("link").textContent);
const figure = (label) => screen.getByText(label).parentElement;
const salesShown = () => screen.getByText("Sales shown").nextSibling;
const footerText = () => screen.getByText(/^Showing/).textContent.replace(/\s+/g, " ").trim();
const searchBox = () => screen.getByRole("searchbox", { name: "Search orders" });

beforeEach(() => {
  useAuth.mockReturnValue({ user: ME });
  ordersService.getMyOrders.mockResolvedValue({ orders: ORDERS, pagination: { total: 6, page: 1, totalPages: 1 } });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("Ledger page", () => {
  test("shows a placeholder until the orders arrive", async () => {
    renderLedger();

    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    await loaded();
  });

  test("loads every page of the farmer's orders", async () => {
    ordersService.getMyOrders
      .mockResolvedValueOnce({ orders: many(100), pagination: { totalPages: 2 } })
      .mockResolvedValueOnce({ orders: many(3), pagination: { totalPages: 2 } });
    renderLedger();
    await loaded();

    expect(ordersService.getMyOrders).toHaveBeenNthCalledWith(1, { page: 1, limit: 100 });
    expect(ordersService.getMyOrders).toHaveBeenNthCalledWith(2, { page: 2, limit: 100 });
    expect(figure("Total Transactions")).toHaveTextContent("103");
  });

  test("shows the sales, pending and transaction figures", async () => {
    renderLedger();
    await loaded();

    // Paid: tomatoes 1200 (delivered) + maize 90 (paid) + plantain 70.5 (dispatched)
    expect(figure("Total Sales")).toHaveTextContent("GH₵1,360.50");
    // Groundnuts (pending order) and the shared basket (payment pending)
    expect(figure("Pending Payments")).toHaveTextContent("2");
    expect(figure("Total Transactions")).toHaveTextContent("6");
  });

  test("lists orders with their items, amount and status, linking to each order", async () => {
    renderLedger();
    await loaded();

    expect(rowNames()).toEqual(["Tomatoes", "Yellow maize", "Groundnuts", "Plantain", "Cassava", "Tomatoes + 1 more"]);
    const first = within(bodyRows()[0]);
    expect(first.getByText("6 Dec 2026")).toBeInTheDocument();
    expect(first.getByText("Order #TOMATO01")).toBeInTheDocument();
    expect(first.getByText("4 crates")).toBeInTheDocument();
    expect(first.getByText("GH₵1,200.00")).toBeInTheDocument();
    expect(first.getByText("Delivered")).toBeInTheDocument();
    expect(first.getByRole("link", { name: "Tomatoes" })).toHaveAttribute("href", "/orders/ord_0000tomato01");
  });

  test("counts only the farmer's own items in a shared order", async () => {
    renderLedger();
    await loaded();

    const shared = within(bodyRows()[5]);
    expect(shared.getByText("GH₵350.00")).toBeInTheDocument();
    expect(shared.getByText("2 items")).toBeInTheDocument();
    expect(shared.queryByText(/Rice/)).not.toBeInTheDocument();
  });

  test("shows ten orders a page and moves between pages", async () => {
    const user = userEvent.setup();
    ordersService.getMyOrders.mockResolvedValue({ orders: many(23), pagination: { totalPages: 1 } });
    renderLedger();
    await loaded();

    expect(bodyRows()).toHaveLength(10);
    expect(footerText()).toBe("Showing 1 - 10 of 23 transactions");
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Page 3" }));

    expect(rowNames()).toEqual(["Lot 21", "Lot 22", "Lot 23"]);
    expect(footerText()).toBe("Showing 21 - 23 of 23 transactions");
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  test("leaves out the page buttons when everything fits on one page", async () => {
    renderLedger();
    await loaded();

    expect(screen.queryByRole("navigation", { name: "Ledger pages" })).not.toBeInTheDocument();
    expect(footerText()).toBe("Showing 1 - 6 of 6 transactions");
  });

  test("searches by item or order number", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.type(searchBox(), "tomatoes");
    expect(rowNames()).toEqual(["Tomatoes", "Tomatoes + 1 more"]);

    await user.clear(searchBox());
    await user.type(searchBox(), "groundnut03");
    expect(rowNames()).toEqual(["Groundnuts"]);
  });

  test("filters by the dates chosen, including the last day", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.type(screen.getByLabelText("From"), "2026-11-20");
    await user.type(screen.getByLabelText("To"), "2026-12-02");

    expect(rowNames()).toEqual(["Groundnuts", "Plantain", "Cassava"]);
  });

  test("filters by status", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();
    const status = screen.getByLabelText("Status");

    await user.selectOptions(status, "Awaiting payment");
    expect(rowNames()).toEqual(["Groundnuts", "Tomatoes + 1 more"]);

    await user.selectOptions(status, "Cancelled");
    expect(rowNames()).toEqual(["Cassava"]);

    await user.selectOptions(status, "Paid");
    expect(rowNames()).toEqual(["Tomatoes", "Yellow maize", "Plantain"]);
  });

  test("adds up the paid sales among the orders shown", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    expect(salesShown()).toHaveTextContent("GH₵1,360.50");

    await user.type(searchBox(), "tomatoes");

    expect(salesShown()).toHaveTextContent("GH₵1,200.00");
  });

  test("says when nothing matches and clears the filters", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.type(searchBox(), "rice");

    expect(screen.getByText("No orders match your search or filters.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download PDF Ledger" })).toBeDisabled();

    await user.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);

    expect(searchBox()).toHaveValue("");
    expect(bodyRows()).toHaveLength(6);
  });

  test("points a farmer with no sales to their inventory", async () => {
    ordersService.getMyOrders.mockResolvedValue({ orders: [], pagination: { totalPages: 0 } });
    renderLedger();
    await loaded();

    expect(screen.getByText("No sales yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to inventory" })).toHaveAttribute("href", "/farmer/inventory");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByText("Sales shown")).not.toBeInTheDocument();
  });

  test("says when the orders can't be loaded and tries again", async () => {
    const user = userEvent.setup();
    ordersService.getMyOrders.mockRejectedValueOnce(new Error("Network down"));
    renderLedger();
    await loaded();

    expect(screen.getByRole("alert")).toHaveTextContent("We couldn't load your sales.");
    expect(screen.queryByText("Total Sales")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Total Sales")).toBeInTheDocument();
    expect(rowNames()).toHaveLength(6);
  });

  test("downloads the orders shown as a PDF", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.selectOptions(screen.getByLabelText("Status"), "Paid");
    await user.type(screen.getByLabelText("From"), "2026-12-01");
    await user.click(screen.getByRole("button", { name: "Download PDF Ledger" }));

    await waitFor(() => expect(pdf.doc.save).toHaveBeenCalled());
    const lines = pdf.doc.text.mock.calls.map(([text]) => text);
    expect(lines).toContain("Farmer: Ama Mensah");
    expect(lines).toContain("Period: From 1 Dec 2026");
    expect(lines).toContain("Status: Paid");
    expect(lines).toContain("Sales: GHS 1,290.00");
    const [, table] = pdf.autoTable.mock.calls[0];
    expect(table.body).toEqual([
      [expect.stringMatching(/^6 Dec 2026 /), "Tomatoes", "#TOMATO01", "4 crates", "GHS 1,200.00", "Delivered"],
      [expect.stringMatching(/^4 Dec 2026 /), "Yellow maize", "#0MAIZE02", "10 kg", "GHS 90.00", "Confirmed"],
    ]);
    expect(pdf.doc.save).toHaveBeenCalledWith("ledger.pdf");
  });

  test("says when the PDF can't be made", async () => {
    const user = userEvent.setup();
    pdf.autoTable.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    renderLedger();
    await loaded();

    await user.click(screen.getByRole("button", { name: "Download PDF Ledger" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't create the PDF.");
    expect(screen.getByRole("button", { name: "Download PDF Ledger" })).toBeEnabled();
  });
});
