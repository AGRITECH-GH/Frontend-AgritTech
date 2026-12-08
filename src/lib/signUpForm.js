/**
 * Sign-up form rules: the fields each role needs, validation messages,
 * the request body and where the page sends people afterwards.
 */

export const EMPTY_SIGN_UP_FORM = {
  name: "",
  email: "",
  password: "",
  nationalIdImage: null,
  farmRegistrationImage: null,
  businessCertificateImage: null,
  assignedRegion: "",
  commissionRate: "",
  bio: "",
};

export const PASSWORD_RULE = "Must be at least 8 characters long and include a number.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase();

const validateBasics = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "Full name is required.";
  if (!form.email.trim()) errors.email = "Email address is required.";
  else if (!EMAIL_PATTERN.test(form.email)) errors.email = "Enter a valid email address.";
  if (!form.password) errors.password = "Password is required.";
  else if (form.password.length < 8 || !/\d/.test(form.password)) errors.password = PASSWORD_RULE;
  return errors;
};

const validateFarmer = (form) => {
  const errors = {};
  if (!form.nationalIdImage) {
    errors.nationalIdImage = "National ID image is required for farmers.";
  }
  if (!form.farmRegistrationImage) {
    errors.farmRegistrationImage = "Farm registration image is required for farmers.";
  }
  if (!form.businessCertificateImage) {
    errors.businessCertificateImage = "Business certificate image is required for farmers.";
  }
  if (!form.assignedRegion) {
    errors.assignedRegion = "Region is required for farmers.";
  }
  return errors;
};

const validateAgent = (form) => {
  const errors = {};
  if (!form.assignedRegion) errors.assignedRegion = "Region is required.";

  const commission = parseFloat(form.commissionRate);
  if (form.commissionRate === "" || Number.isNaN(commission)) {
    errors.commissionRate = "Commission rate is required.";
  } else if (commission < 0 || commission > 100) {
    errors.commissionRate = "Commission rate must be between 0 and 100.";
  }

  if (!form.bio.trim()) {
    errors.bio = "Bio is required for agent registration.";
  }
  return errors;
};

/** Every problem with the form, keyed by field. Empty when it can be sent. */
export const validateSignUp = ({ form, role, agreed }) => {
  const normalized = normalizeRole(role);
  return {
    ...(role ? {} : { role: "Please select a user type to continue." }),
    ...validateBasics(form),
    ...(normalized === "FARMER" ? validateFarmer(form) : {}),
    ...(normalized === "AGENT" ? validateAgent(form) : {}),
    ...(agreed ? {} : { terms: "You must agree to the terms to continue." }),
  };
};

/** The multipart body for POST /api/auth/register. */
export const toSignUpPayload = (form, role) => {
  const payload = new FormData();
  payload.append("fullName", form.name);
  payload.append("email", form.email);
  payload.append("password", form.password);
  payload.append("role", role);

  const normalized = normalizeRole(role);
  if (normalized === "FARMER") {
    payload.append("region", form.assignedRegion);
    payload.append("nationalId", form.nationalIdImage);
    payload.append("farmRegistration", form.farmRegistrationImage);
    payload.append("businessCertificate", form.businessCertificateImage);
  } else if (normalized === "AGENT") {
    payload.append("assignedRegion", form.assignedRegion);
    payload.append("commissionRate", form.commissionRate);
    payload.append("bio", form.bio.trim());
  }
  return payload;
};

/** The ?redirect= value, but only when it is a path on this site. */
export const getSafeRedirect = (search) => {
  const redirect = new URLSearchParams(search).get("redirect") || "";
  return redirect.startsWith("/") ? redirect : "";
};

export const getLoginPath = (redirectPath) =>
  redirectPath ? `/login?redirect=${encodeURIComponent(redirectPath)}` : "/login";

export const getVerifyEmailPath = (email, redirectPath) =>
  redirectPath
    ? `/verify-email?email=${encodeURIComponent(email)}&redirect=${encodeURIComponent(redirectPath)}`
    : `/verify-email?email=${encodeURIComponent(email)}`;
