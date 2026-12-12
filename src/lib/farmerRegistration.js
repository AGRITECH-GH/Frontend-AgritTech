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
  { field: "nationalIdImage", label: "National ID Image", upload: "nationalId", missing: "National ID image is required." },
  {
    field: "farmRegistrationImage",
    label: "Farm Registration Image",
    upload: "farmRegistration",
    missing: "Farm registration image is required.",
  },
  {
    field: "businessCertificateImage",
    label: "Business Certificate Image",
    upload: "businessCertificate",
    missing: "Business certificate image is required.",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]{7,20}$/;
export const MIN_PASSWORD_LENGTH = 8;

/** What's wrong with the form, by field: {} when it can be sent. */
export const validateRegistration = (values) => {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = "Full name is required.";
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (values.password.length < MIN_PASSWORD_LENGTH) errors.password = "Password must be at least 8 characters.";
  if (!values.region) errors.region = "Please select a region.";
  if (!PHONE_PATTERN.test(values.phoneNumber.trim())) errors.phoneNumber = "Enter a valid phone number.";
  KYC_DOCUMENTS.forEach(({ field, missing }) => {
    if (!values[field]) errors[field] = missing;
  });
  return errors;
};

export const isRegistrationComplete = (values) => Object.keys(validateRegistration(values)).length === 0;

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
