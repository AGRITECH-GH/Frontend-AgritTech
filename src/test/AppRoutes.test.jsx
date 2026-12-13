/**
 * Acceptance tests for the app's routes: which page each address opens,
 * who may open it, and the title and robots tag each address gets.
 * Every page is replaced by a stub that names itself.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { authService } from "@/lib";
import App from "@/App";

const crash = vi.hoisted(() => ({ page: "" }));
const stubPage = vi.hoisted(() => (name) => ({
  default: () => {
    if (crash.page === name) throw new Error(`${name} broke`);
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

  test("another role is sent to their own home", async () => {
    renderAt("/admin/users", as("FARMER"));
    expect(await screen.findByRole("heading", { name: "Dashboard page" })).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard");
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
  test("shows a way to try again instead of a blank screen", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    crash.page = "Cart";
    renderAt("/cart");
    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    console.error.mockRestore();
  });
});

describe("while the session is being checked", () => {
  test("no page shows yet", () => {
    renderAt("/marketplace", { isAuthenticated: false, loading: true, user: null });
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("page titles and indexing", () => {
  test.each([
    ["/marketplace", "Marketplace | FarmBridge Ghana", "index,follow"],
    ["/login", "Log In | FarmBridge Ghana", "index,follow"],
    ["/signup", "Create Account | FarmBridge Ghana", "index,follow"],
    ["/features", "Features | FarmBridge Ghana", "index,follow"],
    ["/pricing", "Pricing | FarmBridge Ghana", "index,follow"],
    ["/support", "Support | FarmBridge Ghana", "index,follow"],
    ["/cart", "Cart | FarmBridge Ghana", "index,follow"],
    ["/marketplace/l1", "Product Details | FarmBridge Ghana", "index,follow"],
    ["/forgot-password", "FarmBridge | Ghana Agri Marketplace", "index,follow"],
  ])("%s is titled %s", async (path, title, robotsTag) => {
    renderAt(path);
    await screen.findByRole("heading");
    expect(document.title).toBe(title);
    expect(robots()).toBe(robotsTag);
  });

  test.each([
    ["/farmer/ledger", "FARMER"],
    ["/admin/users", "ADMIN"],
    ["/agent/farmers", "AGENT"],
    ["/checkout", "BUYER"],
    ["/orders", "BUYER"],
    ["/messages", "BUYER"],
    ["/profile", "BUYER"],
  ])("%s is kept out of search results", async (path, role) => {
    renderAt(path, as(role));
    await screen.findByRole("heading");
    expect(document.title).toBe("FarmBridge Ghana");
    expect(robots()).toBe("noindex,nofollow");
  });
});
