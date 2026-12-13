// Rules and request bodies for the Profile page's account forms.
// Each validate* returns an error message, or "" when the form is valid.

import { isValidEmail } from "@/lib/utils";

export const MIN_PASSWORD_LENGTH = 8;
const CONTAINS_DIGIT = /\d/;

export const EMPTY_PASSWORD_FORM = { currentPassword: "", newPassword: "", confirmNewPassword: "" };
export const EMPTY_EMAIL_FORM = { newEmail: "", password: "" };

export const validatePasswordChange = ({ currentPassword, newPassword, confirmNewPassword }) => {
  if (!currentPassword || !newPassword) return "Current password and new password are required.";
  if (newPassword.length < MIN_PASSWORD_LENGTH || !CONTAINS_DIGIT.test(newPassword)) {
    return `New password must be at least ${MIN_PASSWORD_LENGTH} characters and include a number.`;
  }
  if (newPassword !== confirmNewPassword) return "New passwords do not match.";
  return "";
};

/** Replacing a temporary password: the same rules, and it can't stay the same. */
export const validateOwnPassword = (form) => {
  if (!form.currentPassword) return "Enter the temporary password your agent gave you.";
  if (form.newPassword && form.newPassword === form.currentPassword) {
    return "Choose a password that's different from the temporary one.";
  }
  return validatePasswordChange(form);
};

export const validateEmailChange = ({ newEmail, password }) => {
  const email = newEmail.trim();
  if (!email || !password) return "New email and current password are required.";
  if (!isValidEmail(email)) return "Enter a valid new email address.";
  return "";
};

export const profileFormFor = (user) => ({
  fullName: user?.fullName || user?.name || "",
  phoneNumber: user?.phoneNumber || "",
  region: user?.region || "",
  bio: user?.bio || "",
});

/** The edit-profile body: trimmed, blanks left out; only agents have a bio. */
export const toProfileUpdate = (form, { isAgent }) => ({
  fullName: form.fullName.trim() || undefined,
  phoneNumber: form.phoneNumber.trim() || undefined,
  region: form.region.trim() || undefined,
  ...(isAgent ? { bio: form.bio.trim() || undefined } : {}),
});

/** The three documents a farmer's KYC needs, in the order the form shows them. */
export const KYC_DOCUMENTS = [
  { field: "nationalId", label: "National ID" },
  { field: "farmRegistration", label: "Farm Registration" },
  { field: "businessCertificate", label: "Business Certificate" },
];

export const hasAllKycDocuments = (documents) =>
  KYC_DOCUMENTS.every(({ field }) => Boolean(documents[field]));

export const toKycFormData = (documents) => {
  const payload = new FormData();
  KYC_DOCUMENTS.forEach(({ field }) => payload.append(field, documents[field]));
  return payload;
};
