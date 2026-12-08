/**
 * Where the auth pages send people next, and the ?redirect= value they
 * carry between sign-up, log-in and email verification.
 */

const POST_VERIFY_KEY = "fb_after_verify";

const AUTH_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password"];

/**
 * A path on this site, or "". "//host" and "/\host" are rejected: browsers
 * read both as another origin.
 */
export const toSafeRedirect = (value) => {
  const path = String(value || "");
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return "";
  // Coming back to a sign-in page after signing in would loop.
  if (AUTH_PAGES.some((page) => path === page || path.startsWith(`${page}?`) || path.startsWith(`${page}/`))) return "";
  return path;
};

/** The ?redirect= value of a query string, when it is safe to follow. */
export const getSafeRedirect = (search) =>
  toSafeRedirect(new URLSearchParams(search).get("redirect"));

const withRedirect = (path, redirectPath) =>
  redirectPath ? `${path}${path.includes("?") ? "&" : "?"}redirect=${encodeURIComponent(redirectPath)}` : path;

export const getLoginPath = (redirectPath) => withRedirect("/login", toSafeRedirect(redirectPath));

// Pages anyone lands on by default: signing in from these goes to the
// user's own home (a farmer's dashboard) rather than back here.
const GENERAL_PAGES = new Set(["/", "/marketplace"]);

/** The log-in page, set to come back to where the user is now. */
export const getLoginPathFrom = (location) => {
  const pathname = location?.pathname || "";
  if (!pathname || GENERAL_PAGES.has(pathname)) return "/login";
  return getLoginPath(`${pathname}${location.search || ""}`);
};

export const getSignUpPath = (redirectPath) => withRedirect("/signup", redirectPath);

export const getVerifyEmailPath = (email, redirectPath) =>
  withRedirect(`/verify-email?email=${encodeURIComponent(email)}`, redirectPath);

/**
 * The verification link in the email opens in a new tab without the
 * redirect, so sign-up keeps it here until the email is verified.
 */
export const rememberPostVerifyRedirect = (redirectPath) => {
  try {
    if (redirectPath) localStorage.setItem(POST_VERIFY_KEY, redirectPath);
    else localStorage.removeItem(POST_VERIFY_KEY);
  } catch {
    // Storage can be blocked; the person then lands on their home page.
  }
};

/** Returns the remembered redirect once, then forgets it. */
export const takePostVerifyRedirect = () => {
  try {
    const saved = localStorage.getItem(POST_VERIFY_KEY);
    localStorage.removeItem(POST_VERIFY_KEY);
    return toSafeRedirect(saved);
  } catch {
    return "";
  }
};
