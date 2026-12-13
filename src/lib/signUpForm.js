import { DEFAULT_COMMISSION_RANGE, describeCommissionProblem } from "@/lib/commissionRange";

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
  commissionRate: null, // untouched: the suggested rate is used
  bio: "",
};

export const PASSWORD_RULE = "Must be at least 8 characters long and include a number.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The register endpoint's own limits. */
const NAME_LENGTH = { min: 2, max: 100 };
const PASSWORD_MAX_LENGTH = 128;

/** What the server stores for KYC documents: JPG, PNG, WEBP or PDF, 10 MB each. */
export const DOCUMENT_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf";
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
const DOCUMENT_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const DOCUMENT_EXTENSIONS = /\.(jpe?g|png|webp|pdf)$/i;

export const DOCUMENT_FIELDS = ["nationalIdImage", "farmRegistrationImage", "businessCertificateImage"];

const formatMegabytes = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;

/** Why the server would refuse this document, or "" when it is fine. */
export const describeDocumentProblem = (file) => {
  if (!file) return "";
  const knownType = file.type ? DOCUMENT_TYPES.has(file.type) : DOCUMENT_EXTENSIONS.test(file.name || "");
  if (!knownType) return "Use a JPG, PNG, WEBP or PDF file.";
  if (file.size > DOCUMENT_MAX_BYTES) {
    return `This file is ${formatMegabytes(file.size)}. Each document must be 10 MB or less.`;
  }
  return "";
};

export const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase();

const validateBasics = (form) => {
  const errors = {};
  const name = form.name.trim();
  if (!name) errors.name = "Full name is required.";
  else if (name.length < NAME_LENGTH.min) errors.name = "Enter at least 2 characters.";
  else if (name.length > NAME_LENGTH.max) errors.name = "Use 100 characters or fewer.";
  if (!form.email.trim()) errors.email = "Email address is required.";
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!form.password) errors.password = "Password is required.";
  else if (form.password.length < 8 || !/\d/.test(form.password)) errors.password = PASSWORD_RULE;
  else if (form.password.length > PASSWORD_MAX_LENGTH) errors.password = "Use 128 characters or fewer.";
  return errors;
};

const MISSING_DOCUMENT = {
  nationalIdImage: "National ID image is required for farmers.",
  farmRegistrationImage: "Farm registration image is required for farmers.",
  businessCertificateImage: "Business certificate image is required for farmers.",
};

const validateFarmer = (form) => {
  const errors = {};
  for (const field of DOCUMENT_FIELDS) {
    const problem = form[field] ? describeDocumentProblem(form[field]) : MISSING_DOCUMENT[field];
    if (problem) errors[field] = problem;
  }
  if (!form.assignedRegion) {
    errors.assignedRegion = "Region is required for farmers.";
  }
  return errors;
};

const validateAgent = (form, commissionRange) => {
  const errors = {};
  if (!form.assignedRegion) errors.assignedRegion = "Region is required.";

  const rateProblem = describeCommissionProblem(form.commissionRate, commissionRange);
  if (rateProblem) errors.commissionRate = rateProblem;

  if (!form.bio.trim()) {
    errors.bio = "Bio is required for agent registration.";
  }
  return errors;
};

/** Every problem with the form, keyed by field. Empty when it can be sent. */
export const validateSignUp = ({ form, role, agreed, commissionRange = DEFAULT_COMMISSION_RANGE }) => {
  const normalized = normalizeRole(role);
  return {
    ...(role ? {} : { role: "Please select a user type to continue." }),
    ...validateBasics(form),
    ...(normalized === "FARMER" ? validateFarmer(form) : {}),
    ...(normalized === "AGENT" ? validateAgent(form, commissionRange) : {}),
    ...(agreed ? {} : { terms: "You must agree to the terms to continue." }),
  };
};

/** The multipart body for POST /api/auth/register. */
export const toSignUpPayload = (form, role) => {
  const payload = new FormData();
  payload.append("fullName", form.name.trim());
  payload.append("email", form.email.trim());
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

const GENERIC_FAILURE = "We couldn't create your account. Please try again.";

/**
 * Which field a failed sign-up belongs to, and what to say. "form" means
 * the whole form: it is shown above the fields.
 */
export const placeSignUpError = (error) => {
  const status = error?.status;
  const message = String(error?.message || "");
  const details = Array.isArray(error?.data?.errors) ? error.data.errors.filter(Boolean) : [];

  if (status === 409) {
    return { field: "email", message: "An account with this email already exists. Log in instead." };
  }
  if (status === 413) {
    return { field: "form", message: "A document is too large. Each must be 10 MB or less." };
  }
  if (details.length > 0) return { field: "form", message: details.join(" ") };
  if (/password/i.test(message)) return { field: "password", message };
  if (/invalid role/i.test(message)) return { field: "role", message: "Please select a user type to continue." };
  if (!message || status >= 500 || /api request failed/i.test(message)) {
    return { field: "form", message: GENERIC_FAILURE };
  }
  return { field: "form", message };
};
