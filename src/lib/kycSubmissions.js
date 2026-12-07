/**
 * Helpers for the admin KYC review queue: reading API responses,
 * status display, and email-delivery wording.
 */

export const KYC_QUEUE_LIMIT = 50;

export const KYC_QUEUES = {
  pending: {
    label: "Pending Queue",
    heading: "Pending farmers",
    emptyTitle: "No pending KYC submissions",
    emptyDescription: "New farmer uploads will appear here for review.",
  },
  reviewed: {
    label: "Decision History",
    heading: "Reviewed farmers",
    emptyTitle: "No reviewed KYC decisions",
    emptyDescription:
      "Approved and rejected KYC decisions will appear here after review.",
  },
};

export const REVIEWED_STATUS_FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

export const EMPTY_PAGINATION = { total: 0, page: 1, limit: 20, totalPages: 1 };

export const extractSubmissions = (response) => {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const candidates = [
    response.submissions,
    response.items,
    response.data?.submissions,
    response.data?.items,
    response.data,
  ];

  return candidates.find(Array.isArray) || [];
};

export const normalizeSubmission = (submission, index = 0) => ({
  id: submission.id || `submission-${index}`,
  fullName: submission.fullName || submission.name || "Unknown Farmer",
  email: submission.email || "No email",
  phoneNumber: submission.phoneNumber || "-",
  region: submission.region || "-",
  kycStatus: submission.kycStatus || "PENDING",
  kycSubmittedAt: submission.kycSubmittedAt || submission.createdAt || null,
  kycApprovedAt: submission.kycApprovedAt || null,
  kycRejectReason: submission.kycRejectReason || "",
  kycEmailLastSentAt: submission.kycEmailLastSentAt || null,
  kycEmailLastStatus: submission.kycEmailLastStatus || null,
  kycEmailLastAction: submission.kycEmailLastAction || null,
  kycEmailLastError: submission.kycEmailLastError || null,
  nationalIdImageUrl: submission.nationalIdImageUrl || "",
  farmRegistrationImageUrl: submission.farmRegistrationImageUrl || "",
  businessCertificateImageUrl: submission.businessCertificateImageUrl || "",
});

export const getPagination = (response) => {
  const pagination = response?.pagination || response?.data?.pagination || {};

  return {
    total: Number(pagination.total) || 0,
    page: Number(pagination.page) || 1,
    limit: Number(pagination.limit) || 20,
    totalPages: Number(pagination.totalPages) || 1,
  };
};

/** Request parameters for one page of the chosen queue. */
export const toQueueParams = ({ queue, query, reviewedStatus }) => {
  const search = query.trim() || undefined;
  if (queue === "pending") return { search, page: 1, limit: KYC_QUEUE_LIMIT };

  return {
    search,
    status: reviewedStatus === "ALL" ? undefined : reviewedStatus,
    page: 1,
    limit: KYC_QUEUE_LIMIT,
  };
};

const normalizeStatus = (status) => String(status || "").toUpperCase();

export const getStatusBadgeClass = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "APPROVED") return "bg-green-100 text-green-800";
  if (normalized === "REJECTED") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
};

export const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "APPROVED") return "Approved";
  if (normalized === "REJECTED") return "Rejected";
  return "Pending";
};

/** true: delivered, false: failed, null: no email recorded. */
export const getEmailDeliveryState = (submission) => {
  if (!submission?.kycEmailLastSentAt) return null;
  return !submission.kycEmailLastError;
};

export const getEmailDeliveryActionLabel = (action) => {
  const normalized = normalizeStatus(action);
  if (normalized === "APPROVE") return "approval";
  if (normalized === "REJECT") return "rejection";
  if (normalized === "RESEND") return "resend";
  return "decision";
};

export const describeEmailDeliveryState = (state) => {
  if (state === true) return "delivered";
  if (state === false) return "failed";
  return "unknown";
};

export const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export const isPdfDocument = (url) => /\.pdf($|\?)/i.test(String(url || ""));

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const countSubmittedOn = (submissions, day = new Date()) =>
  submissions.filter((submission) => {
    const submittedAt = new Date(submission.kycSubmittedAt || "");
    return !Number.isNaN(submittedAt.getTime()) && isSameDay(submittedAt, day);
  }).length;

export const KYC_DOCUMENT_FIELDS = [
  { key: "nationalIdImageUrl", title: "National ID" },
  { key: "farmRegistrationImageUrl", title: "Farm Registration" },
  { key: "businessCertificateImageUrl", title: "Business Certificate" },
];
