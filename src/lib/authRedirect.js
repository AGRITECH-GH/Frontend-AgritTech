/**
 * Where the auth pages send people next, and the ?redirect= value they
 * carry between sign-up, log-in and email verification.
 */

const POST_VERIFY_KEY = "fb_after_verify";

/**
 * A path on this site, or "". "//host" and "/\host" are rejected: browsers
 * read both as another origin.
 */
export const toSafeRedirect = (value) => {
  const path = String(value || "");
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return "";
  return path;
};

/** The ?redirect= value of a query string, when it is safe to follow. */
export const getSafeRedirect = (search) =>
  toSafeRedirect(new URLSearchParams(search).get("redirect"));

const withRedirect = (path, redirectPath) =>
  redirectPath ? `${path}${path.includes("?") ? "&" : "?"}redirect=${encodeURIComponent(redirectPath)}` : path;

export const getLoginPath = (redirectPath) => withRedirect("/login", redirectPath);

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
