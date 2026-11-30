// A fake FarmBridge API for Playwright, so the manual's screenshots can be
// taken without a real backend. Attach it with `attachMockApi(page, role)`.
import * as D from "./mock-data.mjs";

export const API = "http://api.mock";

const IMAGES = {
  tomato: ["🍅", "#fde2e2", "#f8b4b4"],
  maize: ["🌽", "#fef3c7", "#fcd34d"],
  yam: ["🍠", "#f5e6d3", "#d6b48c"],
  plantain: ["🍌", "#ecfccb", "#bef264"],
  pineapple: ["🍍", "#fef9c3", "#fde047"],
  rice: ["🍚", "#f5f5f4", "#d6d3d1"],
  eggs: ["🥚", "#fff7ed", "#fed7aa"],
  cassava: ["🥔", "#f5ebe0", "#d5bdaf"],
  onion: ["🧅", "#fae8ff", "#e9d5ff"],
  pepper: ["🫑", "#dcfce7", "#86efac"],
  mango: ["🥭", "#ffedd5", "#fdba74"],
  cocoyam: ["🥔", "#ede9e3", "#c8bfb0"],
  "doc-id": ["🪪", "#e0f2fe", "#bae6fd"],
  "doc-farm": ["📄", "#f1f5f9", "#cbd5e1"],
  "doc-cert": ["📜", "#fef9c3", "#fde68a"],
};

const svg = (name) => {
  const [emoji, a, b] = IMAGES[name] || ["🌱", "#ecfdf5", "#a7f3d0"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#g)"/>
<text x="400" y="370" font-size="260" text-anchor="middle" font-family="Noto Color Emoji, Apple Color Emoji, sans-serif">${emoji}</text></svg>`;
};

const fakeJwt = (user) => {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${enc({ alg: "none" })}.${enc({ id: user.id, role: user.role, isVerified: true })}.sig`;
};

const paginate = (arr, url, key) => {
  const page = Number(url.searchParams.get("page") || 1);
  const limit = Number(url.searchParams.get("limit") || 12);
  const slice = arr.slice((page - 1) * limit, page * limit);
  return { [key]: slice, pagination: { page, limit, total: arr.length, totalPages: Math.max(1, Math.ceil(arr.length / limit)) } };
};

/**
 * @param {import('playwright').Page} page
 * @param {"FARMER"|"BUYER"|"AGENT"|"ADMIN"|null} role  null = logged-out guest
 * @param {object} [opts]
 * @param {object} [opts.user]        override fields on the logged-in user
 * @param {boolean} [opts.roleSetupIncomplete]
 * @param {boolean} [opts.cartValidated]
 * @param {boolean} [opts.emptyCart]
 */
export async function attachMockApi(page, role, opts = {}) {
  const me = role ? { ...D.USERS[role], ...(opts.user || {}) } : null;
  const unknown = new Set();

  if (role) {
    await page.addInitScript(() => localStorage.setItem("fb_has_session", "1"));
  }

  // Block third-party analytics so pages settle quickly.
  await page.route(/^https?:\/\/(?!localhost|api\.mock)[^/]*(vercel|sentry)/, (r) => r.fulfill({ status: 204, body: "" }));

  await page.route(`${API}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname;
    const m = req.method();
    const json = (body, status = 200) =>
      route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

    if (p.startsWith("/img/")) {
      return route.fulfill({ status: 200, contentType: "image/svg+xml", body: svg(p.slice(5).replace(".svg", "")) });
    }

    // ── Auth ──
    if (p === "/api/auth/refresh") return me ? json({ accessToken: fakeJwt(me) }) : json({ message: "No session" }, 401);
    if (p === "/api/auth/me") return json({ user: me });
    if (p === "/api/auth/role-setup-status")
      return json(opts.roleSetupIncomplete
        ? { role: me.role, roleSetupComplete: false, missingFields: me.role === "AGENT" ? ["phoneNumber", "commissionRate", "bio"] : ["phoneNumber", "nationalId", "farmRegistration", "businessCertificate"] }
        : { role: me?.role, roleSetupComplete: true, missingFields: [] });
    if (p === "/api/auth/login") return json({ accessToken: fakeJwt(D.USERS.BUYER), user: D.USERS.BUYER });
    if (p.startsWith("/api/auth/")) return json({ message: "OK", user: me });

    // ── Catalogue ──
    if (p === "/api/categories") return json({ categories: D.CATEGORIES.filter((c) => c.isActive) });
    if (p === "/api/admin/categories") return json({ categories: D.CATEGORIES });
    if (p === "/api/listings" && m === "GET") {
      let list = [...D.LISTINGS];
      const mine = url.searchParams.get("mine");
      const category = url.searchParams.get("category");
      const search = (url.searchParams.get("search") || "").toLowerCase();
      if (mine && me) list = list.filter((l) => l.sellerId === me.id);
      else if (!me || me.role !== "ADMIN") list = list.filter((l) => l.quantityAvailable > 0);
      if (category) list = list.filter((l) => l.categoryId === category || l.category.name === category);
      if (search) list = list.filter((l) => l.title.toLowerCase().includes(search));
      return json(paginate(list, url, "listings"));
    }
    const lm = p.match(/^\/api\/listings\/([^/]+)$/);
    if (lm && m === "GET") return json({ listing: D.listingById(lm[1]) || D.LISTINGS[0] });
    if (p.startsWith("/api/listings")) return json({ message: "Saved", listing: { ...D.LISTINGS[0], id: "lst-new-000099" } });

    // ── Cart / orders / payments ──
    if (p === "/api/cart" && m === "GET") return json({ cart: opts.emptyCart ? { items: [] } : D.CART });
    if (p === "/api/cart/validate") {
      const sub = D.CART.items.reduce((s, i) => s + i.listing.pricePerUnit * i.quantity, 0);
      return json({ valid: true, issues: [], total: Math.round(sub * 1.05 * 100) / 100 });
    }
    if (p.startsWith("/api/cart")) return json({ cart: D.CART });
    if (p === "/api/orders" && m === "GET") {
      const list = me?.role === "BUYER" ? D.BUYER_ORDERS : D.ORDERS;
      return json({ orders: list, pagination: { page: 1, limit: 50, total: list.length, totalPages: 1 } });
    }
    const om = p.match(/^\/api\/orders\/([^/]+)$/);
    if (om) return json({ order: [...D.ORDERS, ...D.BUYER_ORDERS].find((o) => o.id === om[1]) || D.ORDERS[0] });
    if (p.startsWith("/api/orders")) return json({ order: D.ORDERS[0] });
    if (p.startsWith("/api/payments/order/")) return json({ status: "SUCCESS" });
    if (p.startsWith("/api/payments/verify/")) return json({ status: "SUCCESS", message: "Payment verified successfully. Redirecting to your order..." });

    // ── Barter / negotiations ──
    if (p === "/api/barter" && m === "GET") {
      const status = url.searchParams.get("status");
      return json({ barterRequests: status ? D.BARTERS.filter((b) => b.status === status) : D.BARTERS });
    }
    if (p.startsWith("/api/barter") || p.startsWith("/api/negotiations")) return json({ message: "OK" });

    // ── Messaging / notifications ──
    if (p === "/api/conversations" && m === "GET") return json(D.CONVERSATIONS(me));
    if (p === "/api/conversations/unread-count") return json({ count: 2 });
    if (/^\/api\/conversations\/[^/]+\/messages$/.test(p)) return json({ messages: D.MESSAGES(me) });
    if (p === "/api/conversations") return json({ id: "conv-001" });
    if (p === "/api/notifications" && m === "GET") return json({ notifications: D.NOTIFICATIONS, unreadCount: 3 });
    if (p.startsWith("/api/notifications")) return json({ message: "OK" });

    // ── Reviews / disputes / public profile ──
    if (p === "/api/reviews") return json({ reviews: D.REVIEWS });
    if (p === "/api/disputes" && m === "GET") return json({ disputes: D.DISPUTES.filter((d) => d.raisedBy.fullName === me?.fullName) });
    if (p === "/api/admin/disputes") return json({ disputes: D.DISPUTES });
    if (p.startsWith("/api/disputes") || p.startsWith("/api/admin/disputes/")) return json({ message: "OK" });
    const pm = p.match(/^\/api\/users\/([^/]+)\/(profile|reviews|stats)$/);
    if (pm) {
      const u = D.USERS.FARMER;
      if (pm[2] === "reviews") return json({ reviews: D.REVIEWS.slice(0, 1) });
      return json({
        profile: { ...u, bio: "Third-generation farmer growing tomatoes, maize and yam near Ejura, Ashanti Region." },
        stats: { averageRating: 4.8, totalReviews: 23, completedSales: 61, totalListings: 4 },
        portfolio: D.LISTINGS.filter((l) => l.sellerId === u.id),
      });
    }

    // ── Agents ──
    if (p === "/api/agents/my-farmers") return json({ farmers: D.MY_FARMERS });
    if (p === "/api/agents/requests" && m === "GET") return json({ requests: D.AGENT_REQUESTS });
    if (p === "/api/agents" && m === "GET") return json(paginate(D.AGENTS, url, "agents"));
    if (p.startsWith("/api/agents")) return json({ message: "OK", farmer: D.MY_FARMERS[3] });

    // ── Admin ──
    if (p === "/api/admin/stats") return json({ stats: { totalUsers: 1284, activeListings: 342, platformRevenue: 48250.75 } });
    if (p === "/api/admin/users") return json(paginate(D.ADMIN_USERS, url, "users"));
    if (p === "/api/admin/kyc/pending") return json({ submissions: D.KYC_PENDING, pagination: { page: 1, limit: 10, total: 3, totalPages: 1 } });
    if (p === "/api/admin/kyc/reviewed") return json({ submissions: D.KYC_REVIEWED, pagination: { page: 1, limit: 10, total: 2, totalPages: 1 } });
    const km = p.match(/^\/api\/admin\/kyc\/([^/]+)$/);
    if (km) return json({ user: [...D.KYC_PENDING, ...D.KYC_REVIEWED].find((s) => s.id === km[1]) || D.KYC_PENDING[0] });
    if (p === "/api/admin/orders") return json({ orders: D.ADMIN_ORDERS, pagination: { page: 1, limit: 50, total: D.ADMIN_ORDERS.length, totalPages: 1 } });
    if (p.startsWith("/api/admin")) return json({ message: "OK" });

    unknown.add(`${m} ${p}`);
    return json({});
  });

  return { unknown };
}
