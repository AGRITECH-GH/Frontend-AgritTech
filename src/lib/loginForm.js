/**
 * The log-in form: its checks, the errors it can show, and where each role
 * goes after signing in.
 */

export const EMPTY_LOGIN_FORM = { email: "", password: "", rememberMe: false };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The form's problems, keyed by field; empty when it can be sent. Spaces around the email don't count. */
export const validateLogin = (form) => {
  const errors = {};
  const email = form.email.trim();
  if (!email) errors.email = "Email address is required.";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
  if (!form.password) errors.password = "Password is required.";
  return errors;
};

const OAUTH_ERRORS = {
  oauth_email_conflict:
    "This email is already registered with password login. Use email/password for this account.",
  google_failed: "Google sign-in failed. Please try again.",
};

/** What a Google sign-in ?error= code means; any code we don't know gets the general message. */
export const describeOAuthError = (search) => {
  const code = new URLSearchParams(search).get("error");
  if (!code) return "";
  return OAUTH_ERRORS[code] || OAUTH_ERRORS.google_failed;
};

/**
 * What to say when signing in fails. Shown above the form: a wrong email
 * and a wrong password look the same to the server, so neither field is
 * singled out.
 */
export const describeLoginError = (err) => {
  const status = err?.status;
  if (!status) return "We couldn't reach FarmBridge. Check your connection and try again.";
  if (status === 401) return "That email and password don't match. Check them, or reset your password.";
  if (status >= 500) return "Something went wrong on our side. Please try again in a moment.";
  return err?.message || "We couldn't sign you in. Please try again.";
};

/** Farmers and agents must finish role setup before anything else. */
export const needsRoleSetupCheck = (role) => role === "AGENT" || role === "FARMER";

const HOME_AFTER_LOGIN = {
  ADMIN: "/admin/dashboard",
  AGENT: "/agent/dashboard",
  FARMER: "/farmer/dashboard",
};

/**
 * Where to go after signing in: role setup if it isn't finished, else the
 * page that sent the user here, else their home. A page their role can't
 * open sends them home from there.
 */
export const getLoginDestination = ({ role, redirectPath, roleSetupComplete = true }) => {
  if (needsRoleSetupCheck(role) && !roleSetupComplete) return { path: "/complete-role-setup" };
  if (redirectPath) return { path: redirectPath, replace: true };
  return { path: HOME_AFTER_LOGIN[role] || "/marketplace", replace: true };
};
