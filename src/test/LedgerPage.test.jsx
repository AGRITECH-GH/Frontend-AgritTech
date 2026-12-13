/**
 * Acceptance tests for the farmer's sales ledger: the figures at the top,
 * the searchable, paged table of orders and the total for what is shown.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ordersService } from "@/lib";
import Ledger from "@/pages/Ledger";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  ordersService: { getMyOrders: vi.fn() },
}));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => <nav aria-label="site" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const order = (id, productName, totalPrice, status, paymentStatus, extra = {}) => ({
  id,
  createdAt: "2026-05-01T12:10:00Z",
  items: [{ productName, quantity: 10, unit: "KG" }],
  totalPrice,
  status,
  payment: { status: paymentStatus },
  ...extra,
});

const ORDERS = [
  order("TRX-1", "Wheat", 1200, "DELIVERED", "SUCCESS"),
  order("TRX-2", "Corn", 90, "CONFIRMED", "SUCCESS"),
  order("TRX-3", "Soy Beans", 140, "PENDING", "PENDING"),
  order("TRX-4", "Millet", 70.5, "DELIVERED", "SUCCESS"),
  order("TRX-5", "Wheat Flour", 65, "DISPATCHED", "SUCCESS"),
  order("TRX-6", "Cassava", 81, "CANCELLED", "FAILED"),
];

const renderLedger = () =>
  render(
    <MemoryRouter>
      <Ledger />
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("heading", { level: 1, name: "Sales & Transaction Ledger" });
const bodyRows = () => screen.getAllByRole("row").slice(1);
const rowNames = () => bodyRows().map((row) => within(row).getAllByRole("cell")[1].querySelector("p").textContent);
const figure = (label) => screen.getByText(label).parentElement;
const footerText = () => screen.getByText(/^Showing/).textContent.replace(/\s+/g, " ").trim();

beforeEach(() => {
  ordersService.getMyOrders.mockResolvedValue({ orders: ORDERS });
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

  test("asks for the farmer's orders", async () => {
    renderLedger();
    await loaded();

    expect(ordersService.getMyOrders).toHaveBeenCalledTimes(1);
  });

  test("shows the sales, pending and transaction figures", async () => {
    renderLedger();
    await loaded();

    // Wheat 1200 + Corn 90 + Millet 70.5 + Wheat Flour 65
    expect(figure("Total Sales")).toHaveTextContent("₵1,425.50");
    expect(figure("Pending Payments")).toHaveTextContent("1");
    expect(figure("Total Transactions")).toHaveTextContent("6");
  });

  test("lists the first page of orders with their details", async () => {
    renderLedger();
    await loaded();

    expect(rowNames()).toEqual(["Wheat", "Corn", "Soy Beans", "Millet"]);
    const first = within(bodyRows()[0]);
    expect(first.getByText("May 01, 2026")).toBeInTheDocument();
    expect(first.getByText("TRX-1")).toBeInTheDocument();
    expect(first.getByText("10 KG")).toBeInTheDocument();
    expect(first.getByText("₵1,200.00")).toBeInTheDocument();
    expect(first.getByText("DELIVERED")).toBeInTheDocument();
    expect(within(bodyRows()[2]).getByText("PENDING")).toBeInTheDocument();
  });

  test("says which orders are shown out of how many", async () => {
    renderLedger();
    await loaded();

    expect(footerText()).toBe("Showing 1 - 4 of 6 transactions");
  });

  test("moves between pages", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.click(screen.getByRole("button", { name: "2" }));

    expect(rowNames()).toEqual(["Wheat Flour", "Cassava"]);
    expect(within(bodyRows()[1]).getByText("CANCELLED")).toBeInTheDocument();
    expect(footerText()).toBe("Showing 5 - 6 of 6 transactions");
  });

  test("searches by item name or transaction ID", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();
    const searchBox = screen.getByRole("searchbox", { name: "Search transactions" });

    await user.type(searchBox, "wheat");
    expect(rowNames()).toEqual(["Wheat", "Wheat Flour"]);

    await user.clear(searchBox);
    await user.type(searchBox, "trx-3");
    expect(rowNames()).toEqual(["Soy Beans"]);
  });

  test("a search starts again from the first page", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.click(screen.getByRole("button", { name: "2" }));
    await user.type(screen.getByRole("searchbox", { name: "Search transactions" }), "a");

    expect(rowNames()[0]).toBe("Wheat");
  });

  test("says when nothing matches the search", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    await user.type(screen.getByRole("searchbox", { name: "Search transactions" }), "rice");

    expect(screen.getByText("No transactions match your search.")).toBeInTheDocument();
    expect(footerText()).toBe("Showing 0 - 0 of 0 transactions");
  });

  test("totals the prices of the matching orders", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    expect(screen.getByText("Total Filtered Period:").nextSibling).toHaveTextContent("₵1,646.50");

    await user.type(screen.getByRole("searchbox", { name: "Search transactions" }), "wheat");

    expect(screen.getByText("Total Filtered Period:").nextSibling).toHaveTextContent("₵1,265.00");
  });

  test("shows the chosen date range", async () => {
    const user = userEvent.setup();
    renderLedger();
    await loaded();

    expect(screen.getByText("Select range")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Start date"), "2026-05-01");
    await user.type(screen.getByLabelText("End date"), "2026-05-31");

    expect(screen.getByText("May 01, 2026 - May 31, 2026")).toBeInTheDocument();
  });

  test("offers a PDF download of the ledger", async () => {
    renderLedger();
    await loaded();

    expect(screen.getByRole("button", { name: "Download PDF Ledger" })).toBeInTheDocument();
  });
});
