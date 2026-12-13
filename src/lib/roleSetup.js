// What the role setup page asks farmers and agents for, how it checks the
// answers, and what it sends.
import { DEFAULT_COMMISSION_RANGE, describeCommissionProblem } from "@/lib/commissionRange";
import { describeDocumentProblem } from "@/lib/signUpForm";

export const SETUP_ROLES = ["FARMER", "AGENT"];

export const needsRoleSetup = (role) => SETUP_ROLES.includes(role);

export const FARMER_DOCUMENTS = [
  { field: "nationalId", label: "National ID" },
  { field: "farmRegistration", label: "Farm registration" },
  { field: "businessCertificate", label: "Business certificate" },
];

const FARMER_FIELDS = ["phoneNumber", "region", ...FARMER_DOCUMENTS.map((doc) => doc.field)];
const AGENT_FIELDS = ["phoneNumber", "assignedRegion", "commissionRate", "bio"];

/** The fields a role fills in, in the order the form shows them. */
export const getSetupFields = (role) => (role === "AGENT" ? AGENT_FIELDS : FARMER_FIELDS);

export const getSetupCopy = (role) =>
  role === "AGENT"
    ? {
        title: "Finish setting up your agent account",
        helperText:
          "Before you can work with farmers on FarmBridge, we need your phone number, the region you cover, your commission rate and a short bio.",
      }
    : {
        title: "Finish setting up your farm account",
        helperText:
          "Before you can sell on FarmBridge, we need your phone number, your region and three documents. Our team checks the documents; you can follow the review on your profile.",
      };

/** "1 thing left" / "3 things left"; empty when nothing is missing. */
export const describeRemaining = (missingFields) => {
  const count = missingFields.length;
  if (count === 0) return "";
  return `${count} ${count === 1 ? "thing" : "things"} left`;
};

export const BIO_MAX_LENGTH = 500;

export const initialSetupForm = (user) => ({
  phoneNumber: user?.phoneNumber || "",
  region: user?.region || "",
  assignedRegion: user?.region || "",
  commissionRate: null, // untouched: the suggested rate is used
  bio: "",
  nationalId: null,
  farmRegistration: null,
  businessCertificate: null,
});

const PHONE_PATTERN = /^(?:0|\+?233)\d{9}$/;

/** A Ghana number: 024 000 0000 or +233 24 000 0000, spaces and dashes allowed. */
export const isGhanaPhoneNumber = (value) => PHONE_PATTERN.test(String(value).replace(/[\s-]/g, ""));

const REQUIRED_MESSAGES = {
  phoneNumber: "Enter your phone number.",
  region: "Choose your region.",
  assignedRegion: "Choose the region you cover.",
  commissionRate: "Enter your commission rate.",
  bio: "Write a short bio.",
  nationalId: "Upload your National ID.",
  farmRegistration: "Upload your farm registration.",
  businessCertificate: "Upload your business certificate.",
};

/** The server's message for a field it says is missing. */
export const describeMissingField = (field) => REQUIRED_MESSAGES[field] || "This is required.";

/**
 * Problems with the answers, by field; empty when the form can be sent.
 * A document the server already has (not in missingFields) is optional.
 */
export const validateRoleSetup = (role, form, missingFields, commissionRange = DEFAULT_COMMISSION_RANGE) => {
  const errors = {};
  const phone = form.phoneNumber.trim();
  if (!phone) errors.phoneNumber = REQUIRED_MESSAGES.phoneNumber;
  else if (!isGhanaPhoneNumber(phone)) errors.phoneNumber = "Enter a Ghana number, like 024 000 0000 or +233 24 000 0000.";

  if (role === "AGENT") {
    if (!form.assignedRegion) errors.assignedRegion = REQUIRED_MESSAGES.assignedRegion;
    const rateProblem = describeCommissionProblem(form.commissionRate, commissionRange);
    if (rateProblem) errors.commissionRate = rateProblem;
    if (!form.bio.trim()) errors.bio = REQUIRED_MESSAGES.bio;
    else if (form.bio.trim().length > BIO_MAX_LENGTH) errors.bio = `Keep the bio to ${BIO_MAX_LENGTH} characters.`;
    return errors;
  }

  if (!form.region) errors.region = REQUIRED_MESSAGES.region;
  FARMER_DOCUMENTS.forEach(({ field }) => {
    const file = form[field];
    if (file) {
      const problem = describeDocumentProblem(file);
      if (problem) errors[field] = problem;
    } else if (missingFields.includes(field)) {
      errors[field] = REQUIRED_MESSAGES[field];
    }
  });
  return errors;
};

/** Agents send JSON; farmers send their documents as multipart form data. */
export const buildRoleSetupPayload = (role, form) => {
  if (role === "AGENT") {
    return {
      phoneNumber: form.phoneNumber.trim(),
      assignedRegion: form.assignedRegion,
      commissionRate: form.commissionRate.trim(),
      bio: form.bio.trim(),
    };
  }
  const payload = new FormData();
  payload.append("phoneNumber", form.phoneNumber.trim());
  payload.append("region", form.region);
  FARMER_DOCUMENTS.forEach(({ field }) => {
    if (form[field]) payload.append(field, form[field]);
  });
  return payload;
};

const CONNECTION_PROBLEM = "We couldn't reach FarmBridge. Check your connection and try again.";

export const describeStatusLoadError = (err) =>
  err?.status ? "We couldn't load your account setup. Please try again." : CONNECTION_PROBLEM;

/**
 * Why saving failed, in words for the user, with the fields the server
 * says are still missing.
 */
export const describeSetupSaveError = (err) => {
  if (!err?.status) return { message: CONNECTION_PROBLEM, missingFields: [] };
  const missingFields = Array.isArray(err.data?.missingFields) ? err.data.missingFields : [];
  if (missingFields.length) {
    return { message: "Some details are still missing. Fill in the marked fields.", missingFields };
  }
  if (err.status === 429) {
    return { message: "Too many tries in a short time. Wait a few minutes and try again.", missingFields: [] };
  }
  if (err.status === 400 && err.message) return { message: err.message, missingFields: [] };
  return { message: "We couldn't save your details. Please try again.", missingFields: [] };
};
