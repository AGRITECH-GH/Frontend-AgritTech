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

const farmer = { roles: ["FARMER"], setup: true };
const agent = { roles: ["AGENT"], setup: true };
const admin = { roles: ["ADMIN"] };
const buyer = { roles: ["BUYER"] };

/** Every address the app knows, the page it opens and who may open it. */
export const ROUTES = [
  // Public
  { path: "/signup", page: Pages.SignUp, access: PUBLIC },
  { path: "/login", page: Pages.Login, access: PUBLIC },
  { path: "/forgot-password", page: Pages.ForgotPassword, access: PUBLIC },
  { path: "/reset-password", page: Pages.ResetPassword, access: PUBLIC },
  // Sign-up and the verification email both link to /verify-email; /verify is the older path.
  { path: "/verify-email", page: Pages.VerifyEmail, access: PUBLIC },
  { path: "/verify", page: Pages.VerifyEmail, access: PUBLIC },
  { path: "/features", page: Pages.Features, access: PUBLIC },
  { path: "/pricing", page: Pages.Pricing, access: PUBLIC },
  { path: "/support", page: Pages.Support, access: PUBLIC },
  { path: "/verify-email-change", page: Pages.VerifyEmailChange, access: PUBLIC },
  { path: "/payments/return", page: Pages.PaymentReturn, access: PUBLIC },
  { path: "/profile/:userId", page: Pages.PublicProfile, access: PUBLIC },
  { path: "/auth/google/success", page: Pages.GoogleAuthSuccess, access: PUBLIC },
  { path: "/complete-role-setup", page: Pages.CompleteRoleSetup, access: SIGNED_IN },

  // Buying
  { path: "/marketplace", page: Pages.Marketplace, access: PUBLIC },
  { path: "/marketplace/:id", page: Pages.MarketplaceDetails, access: PUBLIC },
  { path: "/cart", page: Pages.Cart, access: PUBLIC },
  { path: "/checkout", page: Pages.Checkout, access: buyer },
  { path: "/orders", page: Pages.Orders, access: SIGNED_IN },
  { path: "/orders/:id", page: Pages.Orders, access: SIGNED_IN },
  { path: "/reviews", page: Pages.Reviews, access: SIGNED_IN },
  { path: "/reviews/new", page: Pages.Reviews, access: SIGNED_IN },
  { path: "/disputes", page: Pages.Disputes, access: SIGNED_IN },
  { path: "/disputes/new", page: Pages.Disputes, access: SIGNED_IN },

  // Farmers
  { path: "/farmer/dashboard", page: Pages.Dashboard, access: farmer },
  { path: "/farmer/ledger", page: Pages.Ledger, access: farmer },
  { path: "/farmer/inventory", page: Pages.Inventory, access: farmer },
  { path: "/farmer/inventory/add-product", page: Pages.AddProduct, access: farmer },
  { path: "/farmer/proposals", page: Pages.BarterProposals, access: farmer },
  { path: "/activity", page: Pages.Activity, access: farmer },

  // Agents
  { path: "/agent/dashboard", page: Pages.AgentDashboard, access: agent },
  { path: "/agent/farmers", page: Pages.AgentFarmers, access: agent },

  // Account
  { path: "/profile", page: Pages.Profile, access: SIGNED_IN },
  { path: "/messages", page: Pages.Messages, access: SIGNED_IN },
  { path: "/messages/:conversationId", page: Pages.Messages, access: SIGNED_IN },

  // Admins
  { path: "/admin/dashboard", page: Pages.AdminDashboard, access: admin },
  { path: "/admin/listings", page: Pages.AdminListings, access: admin },
  { path: "/admin/users", page: Pages.AdminUsers, access: admin },
  { path: "/admin/revenue", page: Pages.AdminRevenue, access: admin },
  { path: "/admin/settings", page: Pages.AdminSettings, access: admin },
  { path: "/admin/disputes", page: Pages.AdminDisputes, access: admin },
  { path: "/admin/kyc", page: Pages.AdminKYC, access: admin },

  { path: "*", page: Pages.NotFound, access: PUBLIC },
];
