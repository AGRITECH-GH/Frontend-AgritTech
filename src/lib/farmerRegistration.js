/** Registering a farmer on their behalf: the form, its checks and what's sent. */

export const EMPTY_REGISTRATION = {
  fullName: "",
  email: "",
  password: "",
  region: "",
  phoneNumber: "",
  nationalIdImage: null,
  farmRegistrationImage: null,
  businessCertificateImage: null,
};

/** The three KYC documents: the form field, its label, and the server's field name. */
export const KYC_DOCUMENTS = [
  { field: "nationalIdImage", label: "National ID", upload: "nationalId", missing: "Add a photo or PDF of their national ID." },
  {
    field: "farmRegistrationImage",
    label: "Farm registration",
    upload: "farmRegistration",
    missing: "Add a photo or PDF of their farm registration.",
  },
  {
    field: "businessCertificateImage",
    label: "Business certificate",
    upload: "businessCertificate",
    missing: "Add a photo or PDF of their business certificate.",
  },
];

/** The fields in the order the form shows them. */
export const REGISTRATION_FIELDS = [
  "fullName",
  "email",
  "password",
  "region",
  "phoneNumber",
  ...KYC_DOCUMENTS.map((doc) => doc.field),
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARACTERS = /^\+?[0-9\s()-]+$/;
const MIN_PHONE_DIGITS = 9;
const MAX_PHONE_DIGITS = 15;
export const MIN_PASSWORD_LENGTH = 8;
export const PASSWORD_HINT = "At least 8 characters, including a number. The farmer replaces it when they first log in.";

// What the server accepts for each document.
const DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const DOCUMENT_EXTENSIONS = /\.(jpe?g|png|webp|pdf)$/i;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const DOCUMENT_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf";
export const DOCUMENT_HINT = "Photo (JPG, PNG or WEBP) or PDF, up to 10 MB.";

const countDigits = (text) => (text.match(/\d/g) || []).length;

const CHECKS = {
  fullName: (v) => (v.fullName.trim() ? "" : "Enter the farmer's full name."),
  email: (v) => (EMAIL_PATTERN.test(v.email.trim()) ? "" : "Enter an email address like name@example.com."),
  password: (v) =>
    v.password.length >= MIN_PASSWORD_LENGTH && /\d/.test(v.password)
      ? ""
      : "Use at least 8 characters, including a number.",
  region: (v) => (v.region ? "" : "Choose the farmer's region."),
  phoneNumber: (v) => {
    const phone = v.phoneNumber.trim();
    const digits = countDigits(phone);
    return PHONE_CHARACTERS.test(phone) && digits >= MIN_PHONE_DIGITS && digits <= MAX_PHONE_DIGITS
      ? ""
      : "Enter a phone number like 020 123 4567 or +233 20 123 4567.";
  },
  ...Object.fromEntries(KYC_DOCUMENTS.map(({ field, missing }) => [field, (v) => (v[field] ? "" : missing)])),
};

/** One field's problem, or "" when it's fine. */
export const validateRegistrationField = (field, values) => CHECKS[field](values);

/** What's wrong with the form, by field: {} when it can be sent. */
export const validateRegistration = (values) =>
  Object.fromEntries(
    REGISTRATION_FIELDS.map((field) => [field, validateRegistrationField(field, values)]).filter(([, error]) => error),
  );

export const firstProblemField = (errors) => REGISTRATION_FIELDS.find((field) => errors[field]) || null;

/** Why a chosen document can't be used, or "" when it can. */
export const checkDocument = (file) => {
  if (!file) return "";
  const typeOk = DOCUMENT_TYPES.includes(file.type) || (!file.type && DOCUMENT_EXTENSIONS.test(file.name));
  if (!typeOk) return "Use a JPG, PNG or WEBP photo, or a PDF.";
  if (file.size > MAX_DOCUMENT_BYTES) return "That file is over 10 MB. Use a smaller photo or PDF.";
  return "";
};

/** The details and documents as multipart form data, text trimmed. */
export const buildRegistrationPayload = (values) => {
  const payload = new FormData();
  payload.append("fullName", values.fullName.trim());
  payload.append("email", values.email.trim());
  payload.append("password", values.password);
  payload.append("region", values.region);
  payload.append("phoneNumber", values.phoneNumber.trim());
  KYC_DOCUMENTS.forEach(({ field, upload }) => payload.append(upload, values[field]));
  return payload;
};

/**
 * Where a failed registration's problem belongs: a field when the server
 * named one, otherwise the whole form.
 */
export const describeRegistrationError = ({ status, message = "" } = {}) => {
  if (status === 409 || /email already exists/i.test(message)) {
    return { field: "email", message: "A FarmBridge account already uses this email." };
  }
  if (/password/i.test(message)) return { field: "password", message };
  if (/agent profile not found/i.test(message)) {
    return { field: null, message: "Finish setting up your agent profile before registering farmers." };
  }
  if (status === 400 && message) return { field: null, message };
  if (!status) {
    return { field: null, message: "We couldn't reach FarmBridge. Check your connection and try again." };
  }
  return { field: null, message: "We couldn't register this farmer. Please try again." };
};

/** What the agent sees once a farmer is registered. */
export const describeRegistered = (name) =>
  `${name || "The farmer"} is registered. Give them their email and temporary password; they'll choose their own when they first log in. ` +
  "An admin will check their documents.";
