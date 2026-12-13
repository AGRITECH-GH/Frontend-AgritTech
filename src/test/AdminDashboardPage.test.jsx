/**
 * Acceptance tests for the admin overview: the three figures, the weekly
 * new-listings chart, the regional focus card, the newest users (searched
 * and paged by the server, with a switch that saves) and the report.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { adminService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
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
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib/csvDownload", () => ({ triggerCsvDownload: vi.fn() }));
vi.mock("@/components/admin/AdminLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));
vi.mock("@/components/admin/ListingActivityChart", async () => {
  const { hasListingActivity } = await import("@/lib/adminDashboard");
  return {
    default: ({ data }) => (
      <section>
        <h2>New listings: this week vs last week</h2>
        <ul aria-label="New listings">
          {data.map((d) => (
            <li key={d.day}>{`${d.day} ${d.current}/${d.previous}`}</li>
          ))}
        </ul>
        {!hasListingActivity(data) && (
          <p>No new listings in the last two weeks.</p>
        )}
      </section>
    ),
  };
});

const USERS = [
  {
    id: "u1",
    fullName: "John Doe",
    email: "john@farm.gh",
    role: "FARMER",
    isActive: true,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "u2",
    fullName: "Anne Smith",
    email: "anne@farm.gh",
    role: "BUYER",
    isActive: true,
  },
  {
    id: "u3",
    fullName: "Robert King",
    email: "robert@farm.gh",
    role: "FARMER",
    isActive: false,
  },
  {
    id: "u4",
    fullName: "Grace Mensah",
    email: "grace@agri.gh",
    role: "AGENT",
    isActive: true,
  },
  {
    id: "u5",
    fullName: "Kofi Asante",
    email: "kofi@farm.gh",
    role: "FARMER",
    isActive: true,
  },
  {
    id: "me",
    fullName: "Admin Person",
    email: "admin@farm.gh",
    role: "ADMIN",
    isActive: true,
  },
];

/** A stand-in for the server: searches names and emails, and pages. */
const usersServer = ({ search, page = 1, limit = 20 }) => {
  const q = (search || "").toLowerCase();
  const found = USERS.filter(
    (u) => !q || u.fullName.toLowerCase().includes(q) || u.email.includes(q),
  );
  return Promise.resolve({
    users: found.slice((page - 1) * limit, page * limit),
    pagination: {
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    },
  });
};

const LISTINGS = [
  { id: "l1", location: "Kumasi", createdAt: new Date().toISOString() },
  { id: "l2", location: "kumasi ", createdAt: new Date().toISOString() },
  { id: "l3", location: "Tamale", createdAt: "2020-01-01T00:00:00Z" },
];

const Where = () => {
  const location = useLocation();
  return <p>{`${location.pathname}${location.search}`}</p>;
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

const loaded = () =>
  screen.findByRole("button", { name: /View Total users details/ });
const usersLoaded = () => screen.findByRole("table");
const userRows = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);
const names = () => userRows().map((row) => row.querySelector("p").textContent);
const usersCard = () => screen.getByRole("region", { name: "Newest users" });

beforeEach(() => {
  useAuth.mockReturnValue({ user: { id: "me", role: "ADMIN" } });
  adminService.getDashboardStats.mockResolvedValue({
    stats: { totalUsers: 1234, totalListings: 56 },
  });
  adminService.getAllUsers.mockImplementation(usersServer);
  adminService.updateUser.mockResolvedValue({});
  listingsService.getListings.mockResolvedValue({ listings: LISTINGS });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  console.error.mockRestore?.();
});

test("is titled plainly, and shows a placeholder, then the three figures", async () => {
  renderPage();
  expect(
    screen.getByRole("heading", { level: 1, name: "Admin overview" }),
  ).toBeInTheDocument();
  expect(screen.queryByText(/real-time/i)).not.toBeInTheDocument();
  expect(
    screen.getByRole("status", { name: "Loading overview" }),
  ).toBeInTheDocument();
  await loaded();

  expect(
    screen.getByRole("button", { name: "View Total users details" }),
  ).toHaveTextContent("Total users1,234");
  expect(
    screen.getByRole("button", { name: "View Total listings details" }),
  ).toHaveTextContent("Total listings56");
  expect(
    screen.getByRole("button", { name: "View Platform revenue details" }),
  ).toHaveTextContent("Platform revenue—Not available yet");
});

test("each figure opens its page", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  await user.click(
    screen.getByRole("button", { name: "View Platform revenue details" }),
  );
  expect(screen.getByText("/admin/revenue")).toBeInTheDocument();
});

test("has no date range, Filter or Export buttons that do nothing", async () => {
  renderPage();
  await loaded();
  await usersLoaded();

  expect(
    screen.queryByRole("button", { name: /Last 30 Days/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Filter" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Export" }),
  ).not.toBeInTheDocument();
});

test("charts this week's and last week's new listings", async () => {
  renderPage();
  await loaded();

  const today = (new Date().getDay() + 6) % 7;
  const days = within(
    screen.getByRole("list", { name: "New listings" }),
  ).getAllByRole("listitem");
  expect(days[today]).toHaveTextContent("2/0");
  expect(
    screen.queryByText("No new listings in the last two weeks."),
  ).not.toBeInTheDocument();
});

test("the regional card names the busiest place and opens its listings", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();

  expect(
    screen.getByRole("heading", {
      level: 3,
      name: "Kumasi has the most listings",
    }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "See Kumasi listings" }));
  expect(
    screen.getByText("/admin/listings?location=Kumasi"),
  ).toBeInTheDocument();
});

test("lists the newest users five at a time, from the server", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();

  expect(adminService.getAllUsers).toHaveBeenCalledWith(
    expect.objectContaining({ page: 1, limit: 5 }),
  );
  expect(names()).toEqual([
    "John Doe",
    "Anne Smith",
    "Robert King",
    "Grace Mensah",
    "Kofi Asante",
  ]);
  expect(userRows()[0]).toHaveTextContent("1 Dec 2026");
  expect(within(usersCard()).getByText(/Showing/)).toHaveTextContent(
    "Showing 1–5 of 6 users",
  );

  await user.click(within(usersCard()).getByRole("button", { name: "Next" }));
  await waitFor(() => expect(names()).toEqual(["Admin Person"]));
  expect(within(usersCard()).getByText(/Showing/)).toHaveTextContent(
    "Showing 6–6 of 6 users",
  );
});

test("searches users by name or email once typing pauses", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();

  await user.type(
    within(usersCard()).getByRole("searchbox", { name: "Search users" }),
    "grace",
  );
  await waitFor(() => expect(names()).toEqual(["Grace Mensah"]));
  expect(adminService.getAllUsers).toHaveBeenLastCalledWith(
    expect.objectContaining({ search: "grace", page: 1 }),
  );
  expect(
    within(usersCard()).queryByRole("button", { name: "Next" }),
  ).not.toBeInTheDocument();
});

test("says when no user matches, with a way back", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();

  await user.type(within(usersCard()).getByRole("searchbox"), "zzz");
  expect(
    await within(usersCard()).findByText(/No users match “zzz”/),
  ).toBeInTheDocument();

  await user.click(
    within(usersCard()).getByRole("button", { name: "Clear search" }),
  );
  await waitFor(() => expect(names()).toHaveLength(5));
  expect(within(usersCard()).getByRole("searchbox")).toHaveValue("");
});

test("each user opens on the users page, and Manage all users goes there", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();

  expect(
    within(usersCard()).getByRole("link", { name: "Manage all users" }),
  ).toHaveAttribute("href", "/admin/users");
  await user.click(screen.getByRole("link", { name: "Open Anne Smith" }));
  expect(screen.getByText("/admin/users?q=anne%40farm.gh")).toBeInTheDocument();
});

test("the switch saves the user's status", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();

  await user.click(screen.getByRole("button", { name: "Suspend John Doe" }));

  expect(adminService.updateUser).toHaveBeenCalledWith("u1", {
    isActive: false,
  });
  expect(await within(usersCard()).findByRole("status")).toHaveTextContent(
    "User account disabled successfully.",
  );
  await user.click(
    screen.getByRole("button", { name: "Reactivate Robert King" }),
  );
  expect(adminService.updateUser).toHaveBeenLastCalledWith("u3", {
    isActive: true,
  });
});

test("a failed save says why and leaves the user as they were", async () => {
  const user = userEvent.setup();
  adminService.updateUser.mockRejectedValue(new Error("Could not update user"));
  renderPage();
  await usersLoaded();

  await user.click(screen.getByRole("button", { name: "Suspend John Doe" }));

  expect(await within(usersCard()).findByRole("alert")).toHaveTextContent(
    "Could not update user",
  );
  expect(userRows()[0]).toHaveTextContent("Active");
});

test("your own account can't be switched off", async () => {
  const user = userEvent.setup();
  renderPage();
  await usersLoaded();
  await user.click(within(usersCard()).getByRole("button", { name: "Next" }));

  expect(
    await screen.findByRole("button", {
      name: "You can't suspend your own account",
    }),
  ).toBeDisabled();
});

test("Download report saves a dated CSV of the figures, chart, region and searched users", async () => {
  const user = userEvent.setup();
  renderPage();
  await loaded();
  await usersLoaded();
  await user.type(within(usersCard()).getByRole("searchbox"), "farm.gh");
  await waitFor(() =>
    expect(adminService.getAllUsers).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "farm.gh" }),
    ),
  );

  await user.click(screen.getByRole("button", { name: "Download report" }));

  await waitFor(() => expect(triggerCsvDownload).toHaveBeenCalled());
  const [filename, header, rows] = triggerCsvDownload.mock.calls[0];
  expect(filename).toMatch(/^farmbridge-admin-report-\d{4}-\d{2}-\d{2}\.csv$/);
  expect(header).toEqual(["Section", "Value"]);
  expect(adminService.getAllUsers).toHaveBeenLastCalledWith({
    search: "farm.gh",
    page: 1,
    limit: 200,
  });
  expect(rows).toContainEqual(["Total users", "1,234"]);
  expect(rows).toContainEqual([
    "Regional focus",
    "Kumasi has the most listings",
  ]);
  expect(rows).toContainEqual([
    "John Doe",
    "john@farm.gh",
    "FARMER",
    "Active",
    "1 Dec 2026",
  ]);
  expect(
    rows.filter((row) => String(row[1]).endsWith("@farm.gh")),
  ).toHaveLength(5);
  expect(rows.some((row) => row[0] === "Date range")).toBe(false);
});

test("explains plainly when neither the figures nor the listings load, and tries again", async () => {
  const user = userEvent.setup();
  adminService.getDashboardStats.mockRejectedValueOnce(new Error("down"));
  listingsService.getListings.mockRejectedValueOnce(new Error("down"));
  renderPage();

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent(
    "We couldn't load the figures or listings. Check your connection and try again.",
  );
  expect(
    screen.getByRole("button", { name: "View Total users details" }),
  ).toHaveTextContent("Couldn't load");

  await user.click(within(alert).getByRole("button", { name: "Try again" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "View Total users details" }),
    ).toHaveTextContent("1,234"),
  );
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("says which part didn't load when the other did", async () => {
  listingsService.getListings.mockRejectedValueOnce(new Error("down"));
  renderPage();
  await loaded();

  expect(
    screen.getByText(
      "Listings couldn't be loaded, so the chart and regional focus are empty.",
    ),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", {
      level: 3,
      name: "Listings couldn't be loaded",
    }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: /See .* listings/ }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByText("No new listings in the last two weeks."),
  ).toBeInTheDocument();
});

test("says when the users couldn't be loaded, and tries again", async () => {
  const user = userEvent.setup();
  adminService.getAllUsers.mockRejectedValueOnce(new Error("down"));
  renderPage();

  const alert = await within(
    await screen.findByRole("region", { name: "Newest users" }),
  ).findByRole("alert");
  expect(alert).toHaveTextContent(
    "We couldn't load the users. Check your connection and try again.",
  );

  await user.click(within(alert).getByRole("button", { name: "Try again" }));
  await usersLoaded();
  expect(names()).toHaveLength(5);
});

test("says when there are no users yet", async () => {
  adminService.getAllUsers.mockResolvedValue({
    users: [],
    pagination: { total: 0, totalPages: 0 },
  });
  renderPage();

  expect(await screen.findByText("No users yet.")).toBeInTheDocument();
});
