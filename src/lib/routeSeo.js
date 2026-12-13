/**
 * The title, description and robots tag each address gets. Pages that know
 * more (a product, a profile) set their own on top of these.
 */

const MARKETPLACE = {
  title: "Marketplace | FarmBridge Ghana",
  description: "Browse fresh produce, pantry goods, dairy, and livestock from farmers and sellers across Ghana.",
};

const BY_PATH = {
  "/": MARKETPLACE,
  "/marketplace": MARKETPLACE,
  "/login": {
    title: "Log In | FarmBridge Ghana",
    description: "Log in to your FarmBridge account to manage orders, inventory, and marketplace activity.",
  },
  "/signup": {
    title: "Create Account | FarmBridge Ghana",
    description: "Create a FarmBridge account to buy, sell, and connect with farmers and field agents.",
  },
  "/features": {
    title: "Features | FarmBridge Ghana",
    description: "What buyers, farmers and field agents can do on FarmBridge.",
  },
  "/pricing": {
    title: "Pricing | FarmBridge Ghana",
    description: "FarmBridge is free to join. No fee to list produce, and no service fee on orders.",
  },
  "/support": {
    title: "Support | FarmBridge Ghana",
    description: "Answers to common questions and how to contact the FarmBridge team.",
  },
  "/cart": {
    title: "Cart | FarmBridge Ghana",
    description: "Review your selected marketplace items before checkout.",
  },
};

const PRODUCT = {
  title: "Product Details | FarmBridge Ghana",
  description: "View product details, pricing, and seller information before checkout on FarmBridge.",
};

/** Addresses that belong to someone's account and stay out of search results. */
const isPrivatePath = (pathname) =>
  ["/admin", "/agent", "/farmer", "/orders", "/messages", "/profile"].some((prefix) => pathname.startsWith(prefix)) ||
  pathname === "/complete-role-setup" ||
  pathname === "/checkout";

const PRIVATE = {
  title: "FarmBridge Ghana",
  description: "FarmBridge marketplace and agri-commerce platform.",
  robots: "noindex,nofollow",
};

const DEFAULT = {
  title: "FarmBridge | Ghana Agri Marketplace",
  description: "FarmBridge connects farmers, buyers, and agents to trade agricultural products across Ghana.",
};

/** The SeoMeta props for an address. */
export const seoForPath = (pathname) => {
  if (BY_PATH[pathname]) return { ...BY_PATH[pathname], canonicalPath: pathname };
  if (pathname.startsWith("/marketplace/")) return { ...PRODUCT, canonicalPath: pathname };
  if (isPrivatePath(pathname)) return { ...PRIVATE, canonicalPath: pathname };
  return { ...DEFAULT, canonicalPath: pathname || "/" };
};
