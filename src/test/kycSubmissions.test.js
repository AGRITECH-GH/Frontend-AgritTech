import {
  countSubmittedOn,
  describeSubmittedToday,
  mergeSubmission,
  describeEmailDeliveryState,
  extractSubmissions,
  formatDateTime,
  getEmailDeliveryActionLabel,
  getEmailDeliveryState,
  getPagination,
  getStatusLabel,
  isPdfDocument,
  normalizeSubmission,
  toQueueParams,
} from "@/lib/kycSubmissions";

describe("kycSubmissions", () => {
  test("finds the submissions array wherever the API puts it", () => {
    expect(extractSubmissions([{ id: 1 }])).toEqual([{ id: 1 }]);
    expect(extractSubmissions({ items: [{ id: 2 }] })).toEqual([{ id: 2 }]);
    expect(extractSubmissions({ data: { submissions: [{ id: 3 }] } })).toEqual([{ id: 3 }]);
    expect(extractSubmissions(null)).toEqual([]);
  });

  test("fills in missing submission fields", () => {
    const submission = normalizeSubmission({ name: "Ama", createdAt: "2026-01-01" }, 4);
    expect(submission).toMatchObject({
      id: "submission-4",
      fullName: "Ama",
      email: "No email",
      kycStatus: "PENDING",
      kycSubmittedAt: "2026-01-01",
    });
  });

  test("reads pagination with defaults", () => {
    expect(getPagination({ data: { pagination: { total: "9" } } })).toEqual({
      total: 9, page: 1, limit: 20, totalPages: 1,
    });
  });

  test("builds queue request parameters", () => {
    expect(toQueueParams({ queue: "pending", query: " ama ", reviewedStatus: "APPROVED" })).toEqual({
      search: "ama", page: 1, limit: 20,
    });
    expect(toQueueParams({ queue: "reviewed", query: "", reviewedStatus: "ALL" })).toEqual({
      search: undefined, status: undefined, page: 1, limit: 20,
    });
    expect(toQueueParams({ queue: "reviewed", query: "", reviewedStatus: "REJECTED", page: 3 })).toMatchObject({
      status: "REJECTED", page: 3,
    });
  });

  test("labels statuses and email results", () => {
    expect(getStatusLabel("approved")).toBe("Approved");
    expect(getStatusLabel(undefined)).toBe("Pending");
    expect(getEmailDeliveryActionLabel("REJECT")).toBe("rejection");
    expect(getEmailDeliveryActionLabel(null)).toBe("decision");
    expect(getEmailDeliveryActionLabel("RESEND", "REJECTED")).toBe("rejection");
    expect(getEmailDeliveryActionLabel("approval")).toBe("decision");
    expect(getEmailDeliveryState({})).toBeNull();
    expect(getEmailDeliveryState({ kycEmailLastSentAt: "x" })).toBe(true);
    expect(getEmailDeliveryState({ kycEmailLastSentAt: "x", kycEmailLastError: "boom" })).toBe(false);
    expect(describeEmailDeliveryState(null)).toBe("unknown");
  });

  test("counts submissions made on a given day", () => {
    const day = new Date(2026, 0, 10, 15);
    const items = [
      { kycSubmittedAt: new Date(2026, 0, 10, 8).toISOString() },
      { kycSubmittedAt: new Date(2026, 0, 9, 8).toISOString() },
      { kycSubmittedAt: null },
    ];
    expect(countSubmittedOn(items, day)).toBe(1);
  });

  test("shows a lower bound when the whole newest page is from today", () => {
    const day = new Date(2026, 0, 10, 15);
    const today = { kycSubmittedAt: new Date(2026, 0, 10, 8).toISOString() };
    expect(describeSubmittedToday([today, today], 9, day)).toBe("2+");
    expect(describeSubmittedToday([today, today], 2, day)).toBe("2");
    expect(describeSubmittedToday([], 0, day)).toBe("0");
  });

  test("merges a partial decision response into the full record", () => {
    const full = normalizeSubmission({ id: "a", region: "Volta", nationalIdImageUrl: "x.png", kycRejectReason: "old" });
    const merged = mergeSubmission(full, { id: "a", kycStatus: "APPROVED", kycRejectReason: null });
    expect(merged).toMatchObject({ region: "Volta", nationalIdImageUrl: "x.png", kycStatus: "APPROVED", kycRejectReason: "" });
    expect(mergeSubmission(full, undefined)).toEqual(full);
  });

  test("formats dates and spots PDFs", () => {
    expect(formatDateTime(null)).toBe("-");
    expect(formatDateTime("not a date")).toBe("-");
    expect(isPdfDocument("https://x/doc.PDF?sig=1")).toBe(true);
    expect(isPdfDocument("https://x/id.jpg")).toBe(false);
  });
});
