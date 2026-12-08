// What the role setup page asks farmers and agents for, and what it sends.

const MISSING_FIELD_LABELS = {
  phoneNumber: "Phone number",
  assignedRegion: "Assigned region",
  commissionRate: "Commission rate",
  bio: "Agent bio",
  region: "Region",
  nationalId: "National ID document",
  farmRegistration: "Farm registration document",
  businessCertificate: "Business certificate document",
};

/** "Missing: Phone number, Region"; empty when nothing is missing. */
export const describeMissingFields = (missingFields) => {
  if (missingFields.length === 0) return "";
  const labels = missingFields.map((field) => MISSING_FIELD_LABELS[field] || field);
  return `Missing: ${labels.join(", ")}`;
};

export const SETUP_ROLES = ["FARMER", "AGENT"];

export const needsRoleSetup = (role) => SETUP_ROLES.includes(role);

export const getSetupCopy = (role) =>
  role === "FARMER"
    ? {
        title: "Complete your farmer profile",
        helperText: "Add your contact details and KYC documents before using farmer screens.",
      }
    : {
        title: "Complete your agent profile",
        helperText: "Add your contact details and agent information before using agent screens.",
      };

export const FARMER_DOCUMENTS = ["nationalId", "farmRegistration", "businessCertificate"];

export const initialSetupForm = (user) => ({
  phoneNumber: user?.phoneNumber || "",
  region: user?.region || "",
  assignedRegion: user?.region || "",
  commissionRate: "",
  bio: "",
  nationalId: null,
  farmRegistration: null,
  businessCertificate: null,
});

/** Agents send JSON; farmers send their documents as multipart form data. */
export const buildRoleSetupPayload = (role, form) => {
  if (role === "AGENT") {
    return {
      phoneNumber: form.phoneNumber,
      assignedRegion: form.assignedRegion,
      commissionRate: form.commissionRate,
      bio: form.bio,
    };
  }
  const payload = new FormData();
  payload.append("phoneNumber", form.phoneNumber);
  payload.append("region", form.region);
  FARMER_DOCUMENTS.forEach((field) => {
    if (form[field]) payload.append(field, form[field]);
  });
  return payload;
};
