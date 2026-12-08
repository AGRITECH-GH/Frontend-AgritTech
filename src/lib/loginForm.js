/**
 * The log-in form: its checks, the Google sign-in errors the backend sends
 * back in the address, and where each role goes after signing in.
 */

export const EMPTY_LOGIN_FORM = { email: "", password: "" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The form's problems, keyed by field; empty when it can be sent. */
export const validateLogin = (form) => {
  const errors = {};
  if (!form.email.trim()) errors.email = "Email address is required.";
  else if (!EMAIL_PATTERN.test(form.email)) errors.email = "Enter a valid email address.";
  if (!form.password) errors.password = "Password is required.";
  return errors;
};

const OAUTH_ERRORS = {
  oauth_email_conflict:
    "This email is already registered with password login. Use email/password for this account.",
  google_failed: "Google sign-in failed. Please try again.",
};

/** What a Google sign-in ?error= code means, or "" for none. */
export const describeOAuthError = (search) =>
  OAUTH_ERRORS[new URLSearchParams(search).get("error") || ""] || "";

export const describeLoginError = (err) => err?.message || "Sign-in failed. Please check your credentials.";

/** Farmers and agents must finish role setup before their dashboard. */
export const needsRoleSetupCheck = (role) => role === "AGENT" || role === "FARMER";

/**
 * Where to go after signing in. Only buyers follow ?redirect=, since it
 * comes from buyer pages such as the cart and checkout.
 */
export const getLoginDestination = ({ role, redirectPath, roleSetupComplete = true }) => {
  if (needsRoleSetupCheck(role)) {
    if (!roleSetupComplete) return { path: "/complete-role-setup" };
    return { path: role === "AGENT" ? "/agent/dashboard" : "/farmer/dashboard" };
  }
  if (redirectPath && role === "BUYER") return { path: redirectPath, replace: true };
  if (role === "ADMIN") return { path: "/admin/dashboard" };
  return { path: "/marketplace" };
};
