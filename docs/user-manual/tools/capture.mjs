// Takes every screenshot used in the FarmBridge user manual.
//
// Usage (from the repo root, with the dev server running against the mock API):
//   VITE_API_URL=http://api.mock npx vite --port 5173 --strictPort
//   node docs/user-manual/tools/capture.mjs            # all shots
//   node docs/user-manual/tools/capture.mjs cart       # only shots whose name contains "cart"
//
// Set CHROMIUM_PATH if Playwright cannot find its browser on its own.
import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { attachMockApi } from "./mock-api.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../images");
const BASE = process.env.APP_URL || "http://localhost:5173";
const filter = process.argv[2] || "";

const DESKTOP = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 };
const MOBILE = { ...devices["iPhone 13"] };

const click = (page, text) => page.getByRole("button", { name: text }).first().click();

/**
 * Each shot: name, role (null = guest), url, optional setup(page), optional
 * `full` (whole page), `clip` ({x,y,width,height} in CSS px), mock opts, device.
 */
const SHOTS = [
  // ── Getting started ──
  { name: "01-signup", role: null, url: "/signup", full: true, setup: async (p) => { await p.locator("label[for=role-FARMER]").click(); } },
  { name: "02-signup-agent", role: null, url: "/signup", setup: async (p) => { await p.locator("label[for=role-AGENT]").click(); await p.mouse.wheel(0, 300); } },
  { name: "03-verify-email", role: null, url: "/verify?email=kwame.mensah%40example.com" },
  { name: "04-login", role: null, url: "/login" },
  { name: "05-forgot-password", role: null, url: "/forgot-password" },
  { name: "06-complete-setup", role: "FARMER", url: "/complete-role-setup", mock: { roleSetupIncomplete: true }, full: true },

  // ── Everyone ──
  { name: "07-account-menu", role: "BUYER", url: "/marketplace", clip: { x: 640, y: 0, width: 640, height: 330 }, setup: async (p) => { await click(p, /Ama Owusu/); } },
  { name: "08-messages", role: "BUYER", url: "/messages/conv-001" },
  { name: "09-account-settings", role: "BUYER", url: "/profile", full: true },
  { name: "10-notifications", role: "FARMER", url: "/farmer/dashboard", clip: { x: 760, y: 0, width: 520, height: 470 }, setup: async (p) => { await p.getByRole("button", { name: "Notifications" }).click(); } },
  { name: "11-public-profile", role: "BUYER", url: "/profile/usr-farmer-kwame01" },

  // ── Buyer ──
  { name: "20-marketplace", role: "BUYER", url: "/marketplace" },
  { name: "21-product", role: "BUYER", url: "/marketplace/lst-pineap-0005" },
  { name: "22-product-seller", role: "BUYER", url: "/marketplace/lst-pineap-0005", setup: async (p) => { await p.getByText("Seller Information").scrollIntoViewIfNeeded(); await p.mouse.wheel(0, 250); } },
  { name: "23-make-offer", role: "BUYER", url: "/marketplace/lst-pineap-0005", setup: async (p) => { await click(p, /Make an Offer/); await p.fill("#offer-price", "10.50"); await p.fill("#offer-quantity", "200"); await p.fill("#offer-note", "I can collect from Ho on Saturday."); } },
  { name: "24-added-to-cart", role: "BUYER", url: "/marketplace/lst-tomato-0001", setup: async (p) => { await click(p, /Add to Cart/); await p.waitForTimeout(600); } },
  { name: "25-cart", role: "BUYER", url: "/cart" },
  { name: "26-cart-validated", role: "BUYER", url: "/cart", setup: async (p) => { await click(p, /Validate Cart/); } },
  { name: "27-checkout", role: "BUYER", url: "/checkout", setup: async (p) => { await p.getByPlaceholder("e.g. 12 Nkrumah Ave").fill("7 Liberation Rd, Airport Residential, Accra"); await p.getByPlaceholder("e.g. Please call before delivery").fill("Please call 020 555 0202 on arrival."); await click(p, /Pay Online/); } },
  { name: "28-orders", role: "BUYER", url: "/orders" },
  { name: "29-order-pending", role: "BUYER", url: "/orders/ord-c1d2e3f4a5b6f606", full: true },
  { name: "30-order-delivered", role: "BUYER", url: "/orders/ord-4d21aa90f6e7d404", full: true },
  { name: "31-review", role: "BUYER", url: "/reviews/new?orderId=ord-4d21aa90f6e7d404", full: true },
  { name: "32-dispute", role: "BUYER", url: "/disputes/new?orderId=ord-4d21aa90f6e7d404", full: true, setup: async (p) => { await p.fill("#dispute-reason", "Some plantain bunches were overripe"); await p.fill("#dispute-details", "2 of the 5 bunches were soft and could not be sold."); } },
  { name: "33-guest-checkout-prompt", role: null, url: "/marketplace/lst-tomato-0001", clip: { x: 390, y: 270, width: 500, height: 260 }, setup: async (p) => { await click(p, /Add to Cart/); await p.goto(`${BASE}/cart`); await p.waitForTimeout(800); await click(p, /Validate Cart/).catch(() => {}); await p.waitForTimeout(500); await click(p, /Place Order/).catch(() => {}); } },

  // ── Farmer ──
  { name: "40-farmer-dashboard", role: "FARMER", url: "/farmer/dashboard", full: true },
  { name: "41-inventory", role: "FARMER", url: "/farmer/inventory", full: true },
  { name: "42-edit-product", role: "FARMER", url: "/farmer/inventory", setup: async (p) => { await p.getByLabel("Edit product").first().click(); } },
  { name: "43-add-product", role: "FARMER", url: "/farmer/inventory/add-product", full: true, setup: async (p) => {
      await p.getByPlaceholder("e.g. Organic Red Tomatoes").fill("Garden Eggs");
      await p.locator("select").first().selectOption({ label: "Vegetables" });
      await p.getByPlaceholder("0.00").first().fill("25");
      await p.getByPlaceholder("0.00").nth(1).fill("300");
      await p.getByPlaceholder("e.g. North Warehouse, Bin 4").fill("Ejura farm store");
      await p.getByPlaceholder("Optional").first().fill("10");
      await p.getByLabel("Allow negotiation requests").check().catch(() => {});
    } },
  { name: "44-proposals", role: "FARMER", url: "/farmer/proposals", full: true },
  { name: "45-create-barter", role: "FARMER", url: "/farmer/proposals", setup: async (p) => { await click(p, /Create Barter Offer/); } },
  { name: "46-farmer-orders", role: "FARMER", url: "/orders" },
  { name: "47-farmer-order-open", role: "FARMER", url: "/orders/ord-7f3a91c2b4e8a101" },
  { name: "48-ledger", role: "FARMER", url: "/farmer/ledger", full: true },
  { name: "49-activity", role: "FARMER", url: "/activity" },
  { name: "50-farmer-profile", role: "FARMER", url: "/profile", clip: { x: 0, y: 0, width: 1280, height: 620 }, mock: { user: { kycStatus: "REJECTED", kycRejectReason: "National ID image is blurry. Please upload a clearer photo." } } },
  { name: "51-request-agent", role: "FARMER", url: "/profile", setup: async (p) => { await click(p, /Request an agent/); } },

  // ── Agent ──
  { name: "60-agent-dashboard", role: "AGENT", url: "/agent/dashboard" },
  { name: "61-register-farmer", role: "AGENT", url: "/agent/dashboard", setup: async (p) => { await click(p, /Register New Farmer/); } },
  { name: "62-my-farmers", role: "AGENT", url: "/agent/farmers" },
  { name: "63-agent-requests", role: "AGENT", url: "/agent/farmers", setup: async (p) => { await click(p, /^Requests/); } },
  { name: "64-agent-setup", role: "AGENT", url: "/complete-role-setup", mock: { roleSetupIncomplete: true } },

  // ── Admin ──
  { name: "70-admin-dashboard", role: "ADMIN", url: "/admin/dashboard" },
  { name: "71-admin-kyc", role: "ADMIN", url: "/admin/kyc" },
  { name: "72-admin-kyc-history", role: "ADMIN", url: "/admin/kyc", setup: async (p) => { await click(p, /Decision History/); } },
  { name: "73-admin-users", role: "ADMIN", url: "/admin/users" },
  { name: "74-admin-listings", role: "ADMIN", url: "/admin/listings" },
  { name: "75-admin-disputes", role: "ADMIN", url: "/admin/disputes" },
  { name: "76-admin-dispute-confirm", role: "ADMIN", url: "/admin/disputes", setup: async (p) => { await p.getByRole("button", { name: "RESOLVED", exact: true }).nth(1).click(); } },
  { name: "77-admin-revenue", role: "ADMIN", url: "/admin/revenue" },
  { name: "78-admin-settings", role: "ADMIN", url: "/admin/settings" },
  { name: "79-admin-create-category", role: "ADMIN", url: "/admin/settings", setup: async (p) => { await click(p, /Create Category/); } },

  // ── Phone ──
  { name: "90-mobile-marketplace", role: "BUYER", url: "/marketplace", device: MOBILE },
  { name: "91-mobile-product", role: "BUYER", url: "/marketplace/lst-tomato-0001", device: MOBILE },
];

const settle = async (page) => {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(900);
};

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let failed = 0;

for (const shot of SHOTS.filter((s) => s.name.includes(filter))) {
  const ctx = await browser.newContext({ ...(shot.device || DESKTOP), reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await attachMockApi(page, shot.role, shot.mock);
  try {
    await page.goto(BASE + shot.url);
    await settle(page);
    if (shot.setup) {
      await shot.setup(page);
      await settle(page);
    }
    await page.screenshot({ path: path.join(OUT, `${shot.name}.png`), fullPage: Boolean(shot.full), clip: shot.clip });
    console.log(`ok   ${shot.name}${errors.length ? `  (page errors: ${errors.join("; ")})` : ""}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${shot.name}: ${err.message.split("\n")[0]}`);
  }
  await ctx.close();
}

await browser.close();
process.exit(failed ? 1 : 0);
