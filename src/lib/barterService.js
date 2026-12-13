// Barter API Service
import api from "./api";
import { validateImageFiles } from "./utils";

const ALLOWED_BARTER_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
];

const sanitizeCreateBarterPayload = (barterData = {}) => {
  const targetListingId = barterData.targetListingId?.trim();
  const offeredListingId = barterData.offeredListingId?.trim();
  const offeredDescription = barterData.offeredDescription?.trim();
  const message = barterData.message?.trim();
  const offeredQuantity = Number(barterData.offeredQuantity);
  const requestedQuantity = Number(barterData.requestedQuantity);

  if (!targetListingId) {
    throw new Error("Target listing is required.");
  }
  if (!(requestedQuantity > 0)) {
    throw new Error("Requested quantity must be greater than 0.");
  }

  if (offeredListingId) {
    if (!Number.isFinite(offeredQuantity) || offeredQuantity <= 0) {
      throw new Error("Offered quantity must be greater than 0.");
    }

    return {
      targetListingId,
    requestedQuantity,
      offeredListingId,
      offeredQuantity,
      ...(message ? { message } : {}),
    };
  }

  if (!offeredDescription) {
    throw new Error(
      "Offered description is required when no offered listing is selected.",
    );
  }

  if (!Number.isFinite(offeredQuantity) || offeredQuantity <= 0) {
    throw new Error("Offered quantity must be greater than 0.");
  }

  return {
    targetListingId,
    requestedQuantity,
    offeredDescription,
    offeredQuantity,
    ...(message ? { message } : {}),
  };
};

// The most the server sends at once
const BARTER_PAGE_SIZE = 100;

const buildBarterQuery = (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    const normalizedValue =
      key === "status" && typeof value === "string"
        ? value.toUpperCase()
        : value;

    query.append(key, normalizedValue);
  });

  const serialized = query.toString();
  return serialized ? `/api/barter?${serialized}` : "/api/barter";
};

const barterService = {
  /**
   * Create barter request
   * @param {Object} barterData - { targetListingId, offeredDescription?, offeredQuantity?, message?, offeredListingId? }
   * @returns {Promise} { message, barter }
   */
  createBarterRequest: (barterData) =>
    api.apiFetch("/api/barter", {
      method: "POST",
      body: JSON.stringify(sanitizeCreateBarterPayload(barterData)),
    }),

  /**
   * Upload images for a barter request (requester only)
   * @param {string} barterId
   * @param {File[]} files - client-validated: max 3, JPG/JPEG/PNG/WEBP, 5MB each
   * @returns {Promise} { message, images }
   */
  uploadBarterImages: (barterId, files = []) => {
    const selectedFiles = Array.from(files || []);

    if (selectedFiles.length === 0) {
      throw new Error("No files selected.");
    }

    const { isValid, error } = validateImageFiles(selectedFiles, {
      maxFiles: 3,
      maxFilesError: "Maximum 3 images allowed.",
    });

    if (!isValid) {
      throw new Error(error);
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("images", file));

    return api.apiFetch(`/api/barter/${barterId}/images`, {
      method: "POST",
      body: formData,
    });
  },

  /**
   * Get every barter request, however many pages the server splits them into
   * @param {Object} params - { status? }
   * @returns {Promise} { barterRequests }
   */
  getBarterRequests: async (params = {}) => {
    const fetchPage = (page) =>
      api.apiFetch(buildBarterQuery({ ...params, page, limit: BARTER_PAGE_SIZE }), { method: "GET" });

    const first = await fetchPage(1);
    const pageCount = Number(first?.pagination?.totalPages) || 1;
    if (pageCount === 1) return first;

    const rest = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, index) => fetchPage(index + 2)),
    );
    return { ...first, barterRequests: [first, ...rest].flatMap((response) => response.barterRequests) };
  },

  /**
   * Update barter status
   * @param {string} id - Barter request ID
   * @param {Object} data - { status }
   * @returns {Promise}
   */
  updateBarterStatus: (id, data) => {
    const rawStatus =
      typeof data === "string"
        ? data
        : typeof data?.status === "string"
          ? data.status
          : "";
    const status = rawStatus.toUpperCase();

    if (!ALLOWED_BARTER_STATUSES.includes(status)) {
      throw new Error("Invalid barter status.");
    }

    return api.apiFetch(`/api/barter/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },
};

export default barterService;
