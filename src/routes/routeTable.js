import HomeRedirect from "@/components/HomeRedirect";
import * as Pages from "@/routes/pages";

/*
 * Who may open a page:
 * - PUBLIC: anyone.
 * - SIGNED_IN: anyone signed in.
 * - { roles }: only those roles; with `setup`, farmers and agents must also
 *   have finished setting up their role.
 */
export const PUBLIC = "public";
export const SIGNED_IN = "signed-in";

const MARKETPLACE_DESCRIPTION =
  "Browse fresh produce, pantry goods, dairy, and livestock from farmers and sellers across Ghana.";

const farmer = { roles: ["FARMER"], setup: true };
const agent = { roles: ["AGENT"], setup: true };
const admin = { roles: ["ADMIN"] };
const buyer = { roles: ["BUYER"] };

/*
 * Each route also names its page for the browser tab (`title`) and says
 * whether search engines may list it (`indexed`, off unless set). Pages
 * that know more, such as a product, set a fuller title themselves.
 */

/** Every address the app knows, the page it opens and who may open it. */
export const ROUTES = [
  // "/" opens the marketplace
  {
    path: "/",
    page: HomeRedirect,
    access: PUBLIC,
    title: "Marketplace",
    indexed: true,
    description: MARKETPLACE_DESCRIPTION,
  },

  // Public
  {
    path: "/signup",
    page: Pages.SignUp,
    access: PUBLIC,
    title: "Create Account",
    indexed: true,
    description: "Create a FarmBridge account to buy, sell, and connect with farmers and field agents.",
  },
  {
    path: "/login",
    page: Pages.Login,
    access: PUBLIC,
    title: "Log In",
    indexed: true,
    description: "Log in to your FarmBridge account to manage orders, inventory, and marketplace activity.",
  },
  { path: "/forgot-password", page: Pages.ForgotPassword, access: PUBLIC, title: "Reset your password" },
  { path: "/reset-password", page: Pages.ResetPassword, access: PUBLIC, title: "Choose a new password" },
  // Sign-up and the verification email both link to /verify-email; /verify is the older path.
  { path: "/verify-email", page: Pages.VerifyEmail, access: PUBLIC, title: "Verify your email" },
  { path: "/verify", page: Pages.VerifyEmail, access: PUBLIC, title: "Verify your email" },
  {
    path: "/features",
    page: Pages.Features,
    access: PUBLIC,
    title: "Features",
    indexed: true,
    description: "What buyers, farmers and field agents can do on FarmBridge.",
  },
  {
    path: "/pricing",
    page: Pages.Pricing,
    access: PUBLIC,
    title: "Pricing",
    indexed: true,
    description: "FarmBridge is free to join. No fee to list produce, and no service fee on orders.",
  },
  {
    path: "/support",
    page: Pages.Support,
    access: PUBLIC,
    title: "Support",
    indexed: true,
    description: "Answers to common questions and how to contact the FarmBridge team.",
  },
  { path: "/verify-email-change", page: Pages.VerifyEmailChange, access: PUBLIC, title: "Confirm your new email" },
  { path: "/payments/return", page: Pages.PaymentReturn, access: PUBLIC, title: "Payment" },
  { path: "/profile/:userId", page: Pages.PublicProfile, access: PUBLIC, title: "Profile", indexed: true },
  { path: "/auth/google/success", page: Pages.GoogleAuthSuccess, access: PUBLIC, title: "Signing you in" },
  { path: "/complete-role-setup", page: Pages.CompleteRoleSetup, access: SIGNED_IN, title: "Finish setting up" },

  // Buying
  {
    path: "/marketplace",
    page: Pages.Marketplace,
    access: PUBLIC,
    title: "Marketplace",
    indexed: true,
    description: MARKETPLACE_DESCRIPTION,
  },
  {
    path: "/marketplace/:id",
    page: Pages.MarketplaceDetails,
    access: PUBLIC,
    title: "Product Details",
    indexed: true,
    description: "View product details, pricing, and seller information before checkout on FarmBridge.",
  },
  {
    path: "/cart",
    page: Pages.Cart,
    access: PUBLIC,
    title: "Cart",
    indexed: true,
    description: "Review your selected marketplace items before checkout.",
  },
  { path: "/checkout", page: Pages.Checkout, access: buyer, title: "Checkout" },
  { path: "/orders", page: Pages.Orders, access: SIGNED_IN, title: "Orders" },
  { path: "/orders/:id", page: Pages.Orders, access: SIGNED_IN, title: "Order details" },
  { path: "/reviews", page: Pages.Reviews, access: SIGNED_IN, title: "Reviews" },
  { path: "/reviews/new", page: Pages.Reviews, access: SIGNED_IN, title: "Write a review" },
  { path: "/disputes", page: Pages.Disputes, access: SIGNED_IN, title: "Disputes" },
  { path: "/disputes/new", page: Pages.Disputes, access: SIGNED_IN, title: "Open a dispute" },

  // Farmers
  { path: "/farmer/dashboard", page: Pages.Dashboard, access: farmer, title: "Dashboard" },
  { path: "/farmer/ledger", page: Pages.Ledger, access: farmer, title: "Sales ledger" },
  { path: "/farmer/inventory", page: Pages.Inventory, access: farmer, title: "Inventory" },
  { path: "/farmer/inventory/add-product", page: Pages.AddProduct, access: farmer, title: "Add a product" },
  { path: "/farmer/proposals", page: Pages.BarterProposals, access: farmer, title: "Barter proposals" },
  { path: "/activity", page: Pages.Activity, access: farmer, title: "Activity" },

  // Agents
  { path: "/agent/dashboard", page: Pages.AgentDashboard, access: agent, title: "Agent dashboard" },
  { path: "/agent/farmers", page: Pages.AgentFarmers, access: agent, title: "My farmers" },

  // Account
  { path: "/set-password", page: Pages.SetPassword, access: SIGNED_IN, title: "Choose your own password" },
  { path: "/profile", page: Pages.Profile, access: SIGNED_IN, title: "Your profile" },
  { path: "/messages", page: Pages.Messages, access: SIGNED_IN, title: "Messages" },
  { path: "/messages/:conversationId", page: Pages.Messages, access: SIGNED_IN, title: "Messages" },

  // Admins
  { path: "/admin/dashboard", page: Pages.AdminDashboard, access: admin, title: "Admin dashboard" },
  { path: "/admin/listings", page: Pages.AdminListings, access: admin, title: "Admin: listings" },
  { path: "/admin/listing-reviews", page: Pages.AdminListingReviews, access: admin, title: "Admin: listing reviews" },
  { path: "/admin/users", page: Pages.AdminUsers, access: admin, title: "Admin: users" },
  { path: "/admin/refunds", page: Pages.AdminRefunds, access: admin, title: "Admin: refunds" },
  { path: "/admin/revenue", page: Pages.AdminRevenue, access: admin, title: "Admin: orders" },
  { path: "/admin/settings", page: Pages.AdminSettings, access: admin, title: "Admin: settings" },
  { path: "/admin/disputes", page: Pages.AdminDisputes, access: admin, title: "Admin: disputes" },
  { path: "/admin/kyc", page: Pages.AdminKYC, access: admin, title: "Admin: KYC reviews" },

  { path: "*", page: Pages.NotFound, access: PUBLIC, title: "Page not found" },
];
