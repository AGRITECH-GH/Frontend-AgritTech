/**
 * Acceptance tests for the admin's overview: the three figures, the weekly
 * listings chart, the regional focus card, the users table and the report
 * download.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { adminService, listingsService } from "@/lib";
import { triggerCsvDownload } from "@/lib/csvDownload";
import AdminDashboard from "@/pages/AdminDashboard";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  adminService: {
    getDashboardStats: vi.fn(),
    getAllUsers: vi.fn(),
    updateUser: vi.fn(),
  },
  listingsService: { getListings: vi.fn() },
}));
vi.mock("@/lib/csvDownload", () => ({ triggerCsvDownload: vi.fn() }));
vi.mock("@/components/admin/AdminLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));
vi.mock("@/components/admin/ListingActivityChart", () => ({
  default: ({ data }) => (
    <ul aria-label="Listing activity">
      {data.map((d) => (
        <li key={d.day}>{`${d.day} ${d.current}/${d.previous}`}</li>
      ))}
    </ul>
  ),
}));

const USERS = [
  {
    id: 1,
    fullName: "John Doe",
    email: "john@farm.gh",
    role: "FARMER",
    isActive: true,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: 2,
    fullName: "Anne Smith",
    email: "anne@farm.gh",
    role: "BUYER",
    isActive: true,
  },
  {
    id: 3,
    fullName: "Robert King",
    email: "robert@farm.gh",
    role: "FARMER",
    isActive: false,
  },
  {
    id: 4,
    fullName: "Grace Mensah",
    email: "grace@agri.gh",
    role: "AGENT",
    isActive: true,
  },
  {
    id: 5,
    fullName: "Kofi Asante",
    email: "kofi@farm.gh",
    role: "FARMER",
    isActive: true,
  },
];

const LISTINGS = [
  { id: "l1", location: "Kumasi", createdAt: new Date().toISOString() },
  { id: "l2", location: "kumasi ", createdAt: new Date().toISOString() },
  { id: "l3", location: "Tamale", createdAt: "2020-01-01T00:00:00Z" },
];

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<p>Users page</p>} />
        <Route path="/admin/listings" element={<p>Listings page</p>} />
        <Route path="/admin/revenue" element={<p>Revenue page</p>} />
      </Routes>
    </MemoryRouter>,
  );

const loaded = () =>
  screen.findByRole("heading", { level: 1, name: "Admin System Overview" });
const tableText = () => screen.getByRole("table").textContent;

beforeEach(() => {
  adminService.getDashboardStats.mockResolvedValue({
    stats: { totalUsers: 1234, totalListings: 56 },
  });
  adminService.getAllUsers.mockResolvedValue({ users: USERS });
  listingsService.getListings.mockResolvedValue({ listings: LISTINGS });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.clearAllMocks();
  console.error.mockRestore?.();
});

test("shows a placeholder, then the three figures", async () => {
  renderPage();
  expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  await loaded();

  expect(adminService.getAllUsers).toHaveBeenCalledWith({
    page: 1,
    limit: 200,
  });
  expect(listingsService.getListings).toHaveBeenCalledWith({
    page: 1,
    limit: 200,
  });
  expect(
    screen.getByRole("button", { name: "View Total Users details" }),
  ).toHaveTextContent("Total Users1,234");
  expect(
    screen.getByRole("button", { name: "View Total Listings details" }),
  ).toHaveTextContent("Total Listings56");
  expect(
    screen.getByRole("button", { name: "View Platform Revenue details" }),
  ).toHaveTextContent("Platform Revenue—Not available yet");
});

test("each figure opens its page", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(
    screen.getByRole("button", { name: "View Platform Revenue details" }),
  );
  expect(screen.getByText("Revenue page")).toBeInTheDocument();
});

test("charts this week's and last week's new listings", async () => {
  renderPage();
  await loaded();

  const today = (new Date().getDay() + 6) % 7;
  const days = within(
    screen.getByRole("list", { name: "Listing activity" }),
  ).getAllByRole("listitem");
  expect(days).toHaveLength(7);
  expect(days[today]).toHaveTextContent("2/0");
});

test("the regional card names the place with most listings, and Review fills the search with it", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  expect(
    screen.getByRole("heading", {
      level: 3,
      name: "Top Listing Region: Kumasi",
    }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      "Kumasi leads with 2 listings, 1 ahead of the next location.",
    ),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Review Region Data" }));
  expect(
    screen.getByRole("searchbox", { name: "Search users or listings" }),
  ).toHaveValue("Kumasi");
  expect(screen.getByText(/Showing/)).toHaveTextContent(
    "Showing 1 to 0 of 0 users",
  );
});

test("lists users three at a time", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  expect(tableText()).toContain("John Doe");
  expect(tableText()).toContain("1 Dec 2026");
  expect(tableText()).not.toContain("Grace Mensah");
  expect(screen.getByText(/Showing/)).toHaveTextContent(
    "Showing 1 to 3 of 5 users",
  );
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(tableText()).toContain("Grace Mensah");
  expect(screen.getByText(/Showing/)).toHaveTextContent(
    "Showing 4 to 5 of 5 users",
  );
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});

test("searches users by name, email or role, from page 1", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Next" }));

  await user.type(
    screen.getByRole("searchbox", { name: "Search users or listings" }),
    "agent",
  );
  expect(screen.getByText(/Showing/)).toHaveTextContent(
    "Showing 1 to 1 of 1 users",
  );
  expect(tableText()).toContain("Grace Mensah");

  await user.clear(screen.getByRole("searchbox"));
  await user.type(screen.getByRole("searchbox"), "robert@");
  expect(tableText()).toContain("Robert King");
  expect(screen.getByText(/Showing/)).toHaveTextContent("of 1 users");
});

test("the eye button searches for that user", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(screen.getAllByRole("button", { name: "View user" })[1]);
  expect(screen.getByRole("searchbox")).toHaveValue("anne@farm.gh");
  expect(screen.getByText(/Showing/)).toHaveTextContent("of 1 users");
});

test("the switch flips a user's status on screen only", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  const first = screen.getAllByRole("switch")[0];
  expect(first).toBeChecked();
  await user.click(first);

  expect(screen.getAllByRole("switch")[0]).not.toBeChecked();
  expect(
    within(screen.getAllByRole("row")[1]).getByText("Suspended"),
  ).toBeInTheDocument();
  expect(adminService.updateUser).not.toHaveBeenCalled();
});

test("the date button cycles its label without reloading anything", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  const range = screen.getByRole("button", { name: "Last 30 Days" });
  await user.click(range);
  expect(range).toHaveTextContent("This Month");
  await user.click(range);
  await user.click(range);
  expect(range).toHaveTextContent("Last 7 Days");
  expect(adminService.getDashboardStats).toHaveBeenCalledTimes(1);
});

test("Generate Report downloads a CSV of the figures, chart, region and matching users", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await user.type(screen.getByRole("searchbox"), "farmer");

  await user.click(screen.getByRole("button", { name: "Generate Report" }));

  const [filename, header, rows] = triggerCsvDownload.mock.calls[0];
  expect(filename).toBe("admin_dashboard_report.csv");
  expect(header).toEqual(["Section", "Value"]);
  expect(rows).toContainEqual(["Date range", "Last 30 Days"]);
  expect(rows).toContainEqual(["Total Users", "1,234"]);
  expect(rows).toContainEqual(["Regional Focus", "Top Listing Region: Kumasi"]);
  expect(rows).toContainEqual([
    "John Doe",
    "john@farm.gh",
    "FARMER",
    "active",
    "1 Dec 2026",
  ]);
  expect(rows.filter((row) => row[2] === "FARMER")).toHaveLength(3);
  expect(rows.some((row) => row[0] === "Anne Smith")).toBe(false);
});

test("the Filter and Export buttons do nothing", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(screen.getByRole("button", { name: "Filter" }));
  await user.click(screen.getByRole("button", { name: "Export" }));
  expect(triggerCsvDownload).not.toHaveBeenCalled();
});

test("says so when nothing could be loaded", async () => {
  adminService.getDashboardStats.mockRejectedValue(new Error("down"));
  adminService.getAllUsers.mockRejectedValue(new Error("down"));
  listingsService.getListings.mockRejectedValue(new Error("down"));
  renderPage();
  await loaded();

  expect(
    screen.getByText("Failed to load admin dashboard data."),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", {
      level: 3,
      name: "No regional listing activity yet",
    }),
  ).toBeInTheDocument();
});

test("a failed source leaves the others in place, silently", async () => {
  adminService.getAllUsers.mockRejectedValue(new Error("down"));
  renderPage();
  await loaded();

  expect(
    screen.queryByText("Failed to load admin dashboard data."),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "View Total Users details" }),
  ).toHaveTextContent("1,234");
  expect(screen.getByText(/Showing/)).toHaveTextContent("of 0 users");
});
