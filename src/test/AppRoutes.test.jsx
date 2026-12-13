/**
 * Acceptance tests for the app's routes: which page each address opens,
 * who may open it, and the title and robots tag each address gets.
 * Every page is replaced by a stub that names itself.
 */
import { render, screen } from "@testing-library/react";
import { Link, MemoryRouter, useLocation } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { useAuth } from "@/context/useAuth";
import { authService } from "@/lib";
import App from "@/App";

const crash = vi.hoisted(() => ({ page: "", message: "" }));
const stubPage = vi.hoisted(() => (name) => ({
  default: () => {
    if (crash.page === name) throw new Error(crash.message || `${name} broke`);
    return <h1>{`${name} page`}</h1>;
  },
}));

vi.mock("@/context/useAuth", async (importOriginal) => ({ ...(await importOriginal()), useAuth: vi.fn() }));
vi.mock("@/context/AuthContext", () => ({ AuthProvider: ({ children }) => children }));
vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  authService: { getRoleSetupStatus: vi.fn() },
}));
vi.mock("@vercel/speed-insights/react", () => ({ SpeedInsights: () => null }));
vi.mock("@vercel/analytics/react", () => ({ Analytics: () => null }));
vi.mock("@/pages/SignUp", () => stubPage("SignUp"));
vi.mock("@/pages/Login", () => stubPage("Login"));
vi.mock("@/pages/ForgotPassword", () => stubPage("ForgotPassword"));
vi.mock("@/pages/ResetPassword", () => stubPage("ResetPassword"));
vi.mock("@/pages/VerifyEmail", () => stubPage("VerifyEmail"));
vi.mock("@/pages/VerifyEmailChange", () => stubPage("VerifyEmailChange"));
vi.mock("@/pages/GoogleAuthSuccess", () => stubPage("GoogleAuthSuccess"));
vi.mock("@/pages/CompleteRoleSetup", () => stubPage("CompleteRoleSetup"));
vi.mock("@/pages/NotFound", () => stubPage("NotFound"));
vi.mock("@/pages/Features", () => stubPage("Features"));
vi.mock("@/pages/Pricing", () => stubPage("Pricing"));
vi.mock("@/pages/Support", () => stubPage("Support"));
vi.mock("@/pages/Dashboard", () => stubPage("Dashboard"));
vi.mock("@/pages/AgentDashboard", () => stubPage("AgentDashboard"));
vi.mock("@/pages/AgentFarmers", () => stubPage("AgentFarmers"));
vi.mock("@/pages/AdminDashboard", () => stubPage("AdminDashboard"));
vi.mock("@/pages/AdminKYC", () => stubPage("AdminKYC"));
vi.mock("@/pages/AdminListings", () => stubPage("AdminListings"));
vi.mock("@/pages/AdminUsers", () => stubPage("AdminUsers"));
vi.mock("@/pages/AdminRevenue", () => stubPage("AdminRevenue"));
vi.mock("@/pages/AdminSettings", () => stubPage("AdminSettings"));
vi.mock("@/pages/Ledger", () => stubPage("Ledger"));
vi.mock("@/pages/BarterProposals", () => stubPage("BarterProposals"));
vi.mock("@/pages/Inventory", () => stubPage("Inventory"));
vi.mock("@/pages/AddProduct", () => stubPage("AddProduct"));
vi.mock("@/pages/Marketplace", () => stubPage("Marketplace"));
vi.mock("@/pages/MarketplaceDetails", () => stubPage("MarketplaceDetails"));
vi.mock("@/pages/Cart", () => stubPage("Cart"));
vi.mock("@/pages/Checkout", () => stubPage("Checkout"));
vi.mock("@/pages/Orders", () => stubPage("Orders"));
vi.mock("@/pages/PaymentReturn", () => stubPage("PaymentReturn"));
vi.mock("@/pages/Profile", () => stubPage("Profile"));
vi.mock("@/pages/PublicProfile", () => stubPage("PublicProfile"));
vi.mock("@/pages/Activity", () => stubPage("Activity"));
vi.mock("@/pages/Messages", () => stubPage("Messages"));
vi.mock("@/pages/Reviews", () => stubPage("Reviews"));
vi.mock("@/pages/Disputes", () => stubPage("Disputes"));
vi.mock("@/pages/AdminDisputes", () => stubPage("AdminDisputes"));

const LocationProbe = () => {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{pathname + search}</output>;
};

const signedOut = { isAuthenticated: false, loading: false, user: null };
const as = (role) => ({ isAuthenticated: true, loading: false, user: { id: "u1", role } });

const renderAt = (path, auth = signedOut) => {
  useAuth.mockReturnValue(auth);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
};

const opens = async (path, page, auth) => {
  renderAt(path, auth);
  expect(await screen.findByRole("heading", { name: `${page} page` })).toBeInTheDocument();
  expect(screen.getByTestId("location")).toHaveTextContent(path);
};

const robots = () => document.querySelector('meta[name="robots"]')?.getAttribute("content");

beforeEach(() => {
  authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: true });
});

afterEach(() => {
  crash.page = "";
  crash.message = "";
  vi.clearAllMocks();
});

describe("public pages", () => {
  test.each([
    ["/signup", "SignUp"],
    ["/login", "Login"],
    ["/forgot-password", "ForgotPassword"],
    ["/reset-password", "ResetPassword"],
    ["/verify-email", "VerifyEmail"],
    ["/verify", "VerifyEmail"],
    ["/verify-email-change", "VerifyEmailChange"],
    ["/features", "Features"],
    ["/pricing", "Pricing"],
    ["/support", "Support"],
    ["/payments/return", "PaymentReturn"],
    ["/profile/u9", "PublicProfile"],
    ["/auth/google/success", "GoogleAuthSuccess"],
    ["/marketplace", "Marketplace"],
    ["/marketplace/l1", "MarketplaceDetails"],
    ["/cart", "Cart"],
  ])("%s opens the %s page for anyone", async (path, page) => {
    await opens(path, page);
  });

  test("/ opens the marketplace, keeping the query", async () => {
    renderAt("/?search=maize");
    expect(await screen.findByRole("heading", { name: "Marketplace page" })).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/marketplace?search=maize");
  });

  test("an unknown address shows the not-found page", async () => {
    await opens("/no-such-page", "NotFound");
  });
});

describe("pages for anyone signed in", () => {
  test.each([
    ["/complete-role-setup", "CompleteRoleSetup"],
    ["/orders", "Orders"],
    ["/orders/o1", "Orders"],
    ["/reviews", "Reviews"],
    ["/reviews/new", "Reviews"],
    ["/disputes", "Disputes"],
    ["/disputes/new", "Disputes"],
    ["/profile", "Profile"],
    ["/messages", "Messages"],
    ["/messages/c1", "Messages"],
  ])("%s opens the %s page once signed in", async (path, page) => {
    await opens(path, page, as("BUYER"));
  });

  test.each(["/orders/o1", "/profile", "/messages"])("%s sends a signed-out visitor to log in", async (path) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent(`/login?redirect=${encodeURIComponent(path)}`);
  });
});

describe("pages for one role", () => {
  test.each([
    ["/checkout", "Checkout", "BUYER"],
    ["/farmer/dashboard", "Dashboard", "FARMER"],
    ["/farmer/ledger", "Ledger", "FARMER"],
    ["/farmer/inventory", "Inventory", "FARMER"],
    ["/farmer/inventory/add-product", "AddProduct", "FARMER"],
    ["/farmer/proposals", "BarterProposals", "FARMER"],
    ["/activity", "Activity", "FARMER"],
    ["/agent/dashboard", "AgentDashboard", "AGENT"],
    ["/agent/farmers", "AgentFarmers", "AGENT"],
    ["/admin/dashboard", "AdminDashboard", "ADMIN"],
    ["/admin/listings", "AdminListings", "ADMIN"],
    ["/admin/users", "AdminUsers", "ADMIN"],
    ["/admin/revenue", "AdminRevenue", "ADMIN"],
    ["/admin/settings", "AdminSettings", "ADMIN"],
    ["/admin/disputes", "AdminDisputes", "ADMIN"],
    ["/admin/kyc", "AdminKYC", "ADMIN"],
  ])("%s opens the %s page for a %s", async (path, page, role) => {
    await opens(path, page, as(role));
  });

  test("another role is sent to their own home, and told why", async () => {
    renderAt("/admin/users", as("FARMER"));
    expect(await screen.findByRole("heading", { name: "Dashboard page" })).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard");
    expect(screen.getByText("That page is for admin accounts.")).toBeInTheDocument();
  });

  test("a farmer sent from checkout is told it's for buyers", async () => {
    renderAt("/checkout", as("FARMER"));
    expect(await screen.findByText("That page is for buyer accounts.")).toBeInTheDocument();
  });

  test("a buyer can't open the farmer's pages", async () => {
    renderAt("/farmer/ledger", as("BUYER"));
    expect(await screen.findByRole("heading", { name: "Marketplace page" })).toBeInTheDocument();
  });

  test("a farmer who hasn't finished setting up is sent to finish it", async () => {
    authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: false });
    renderAt("/farmer/inventory", as("FARMER"));
    expect(await screen.findByRole("heading", { name: "CompleteRoleSetup page" })).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/complete-role-setup");
  });

  test("an agent who hasn't finished setting up is sent to finish it", async () => {
    authService.getRoleSetupStatus.mockResolvedValue({ roleSetupComplete: false });
    renderAt("/agent/farmers", as("AGENT"));
    expect(await screen.findByRole("heading", { name: "CompleteRoleSetup page" })).toBeInTheDocument();
  });
});

describe("a page that crashes", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  test("shows a way to try again instead of a blank screen", async () => {
    crash.page = "Cart";
    renderAt("/cart");
    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to marketplace" })).toHaveAttribute("href", "/marketplace");
  });

  test("doesn't follow the user to the next page", async () => {
    const user = userEvent.setup();
    crash.page = "Cart";
    useAuth.mockReturnValue(signedOut);
    render(
      <MemoryRouter initialEntries={["/cart"]}>
        <App />
        <Link to="/features">Features</Link>
      </MemoryRouter>,
    );
    await screen.findByText("Something went wrong");

    await user.click(screen.getByRole("link", { name: "Features" }));

    expect(await screen.findByRole("heading", { name: "Features page" })).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong")).not.toBeInTheDocument();
  });

  test("a page whose code can't be downloaded offers to reload", async () => {
    sessionStorage.setItem("fb_chunk_reload_at", String(Date.now()));
    crash.page = "Pricing";
    crash.message = "Failed to fetch dynamically imported module: /assets/Pricing-abc.js";
    renderAt("/pricing");
    expect(await screen.findByRole("alert")).toHaveTextContent("FarmBridge has been updated");
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    sessionStorage.clear();
  });
});

describe("while the session is being checked", () => {
  test("no page shows yet, and screen readers hear it's loading", () => {
    renderAt("/marketplace", { isAuthenticated: false, loading: true, user: null });
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });
});

describe("page titles and indexing", () => {
  test.each([
    ["/marketplace", "Marketplace | FarmBridge Ghana"],
    ["/login", "Log In | FarmBridge Ghana"],
    ["/signup", "Create Account | FarmBridge Ghana"],
    ["/features", "Features | FarmBridge Ghana"],
    ["/pricing", "Pricing | FarmBridge Ghana"],
    ["/support", "Support | FarmBridge Ghana"],
    ["/cart", "Cart | FarmBridge Ghana"],
    ["/marketplace/l1", "Product Details | FarmBridge Ghana"],
    ["/profile/u9", "Profile | FarmBridge Ghana"],
  ])("%s is titled %s and may be listed by search engines", async (path, title) => {
    renderAt(path);
    await screen.findByRole("heading");
    expect(document.title).toBe(title);
    expect(robots()).toBe("index,follow");
  });

  test.each([
    ["/farmer/ledger", "FARMER", "Sales ledger | FarmBridge Ghana"],
    ["/farmer/inventory", "FARMER", "Inventory | FarmBridge Ghana"],
    ["/admin/users", "ADMIN", "Admin: users | FarmBridge Ghana"],
    ["/agent/farmers", "AGENT", "My farmers | FarmBridge Ghana"],
    ["/checkout", "BUYER", "Checkout | FarmBridge Ghana"],
    ["/orders/o1", "BUYER", "Order details | FarmBridge Ghana"],
    ["/messages", "BUYER", "Messages | FarmBridge Ghana"],
    ["/profile", "BUYER", "Your profile | FarmBridge Ghana"],
  ])("%s is titled for its page and kept out of search results", async (path, role, title) => {
    renderAt(path, as(role));
    await screen.findByRole("heading");
    expect(document.title).toBe(title);
    expect(robots()).toBe("noindex,nofollow");
  });

  test.each([
    ["/forgot-password", "Reset your password | FarmBridge Ghana"],
    ["/reset-password", "Choose a new password | FarmBridge Ghana"],
    ["/verify-email", "Verify your email | FarmBridge Ghana"],
    ["/verify-email-change", "Confirm your new email | FarmBridge Ghana"],
    ["/payments/return", "Payment | FarmBridge Ghana"],
    ["/auth/google/success", "Signing you in | FarmBridge Ghana"],
  ])("one-off page %s is kept out of search results", async (path, title) => {
    renderAt(path);
    await screen.findByRole("heading");
    expect(document.title).toBe(title);
    expect(robots()).toBe("noindex,nofollow");
  });

  test("an unknown address is titled not found and kept out of search results", async () => {
    renderAt("/no-such-page");
    await screen.findByRole("heading");
    expect(document.title).toBe("Page not found | FarmBridge Ghana");
    expect(robots()).toBe("noindex,nofollow");
  });
});
