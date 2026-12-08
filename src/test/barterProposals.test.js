import {
  countRequests,
  describeLoadError,
  describeStatusChange,
  describeUpdateError,
  filterByTab,
  normalizeBarterRequest,
} from "@/lib/barterProposals";

const request = (overrides = {}) => ({
  id: "b1",
  status: "PENDING",
  requester: { id: "kofi", fullName: "Kofi" },
  targetListing: { id: "t1", title: "Tomatoes", seller: { id: "me", fullName: "Ama" } },
  offeredListing: { id: "o1", title: "Maize", unit: "BAG", images: [{ imageUrl: "https://img.test/maize.jpg" }] },
  offeredQuantity: 3,
  ...overrides,
});

describe("normalizeBarterRequest", () => {
  test("sees a received proposal from the listing owner's side", () => {
    const p = normalizeBarterRequest(request(), "me");
    expect(p.isReceived).toBe(true);
    expect(p.needsReply).toBe(true);
    expect(p.otherPartyName).toBe("Kofi");
    expect(p.otherPartyId).toBe("kofi");
    expect(p.sides.give.title).toBe("Tomatoes");
    expect(p.sides.get).toEqual({ title: "Maize", amount: "3 bags", imageUrl: "https://img.test/maize.jpg" });
  });

  test("sees a sent proposal from the sender's side, naming the listing's seller", () => {
    const p = normalizeBarterRequest(request({ requester: { id: "me", fullName: "Ama" }, targetListing: { id: "t1", title: "Tomatoes", seller: { id: "yaw", fullName: "Yaw" } } }), "me");
    expect(p.isSent).toBe(true);
    expect(p.needsReply).toBe(false);
    expect(p.otherPartyName).toBe("Yaw");
    expect(p.sides.give.title).toBe("Maize");
    expect(p.sides.get.title).toBe("Tomatoes");
  });

  test("describes an offer without a listing, with no made-up unit", () => {
    const p = normalizeBarterRequest(request({ offeredListing: null, offeredDescription: "cassava", offeredQuantity: 15 }), "me");
    expect(p.offered).toEqual({ title: "cassava", amount: "15", imageUrl: null });
  });

  test("uses the proposal's own photos when the offer isn't a listing", () => {
    const p = normalizeBarterRequest(request({ offeredListing: null, offeredDescription: "cassava", images: [{ imageUrl: "https://img.test/c.jpg" }] }), "me");
    expect(p.offered.imageUrl).toBe("https://img.test/c.jpg");
  });
});

describe("tabs", () => {
  const list = [
    normalizeBarterRequest(request(), "me"),
    normalizeBarterRequest(request({ id: "b2", status: "ACCEPTED" }), "me"),
    normalizeBarterRequest(request({ id: "b3", requester: { id: "me" }, targetListing: { seller: { id: "yaw" } } }), "me"),
  ];

  test("counts each tab", () => {
    expect(countRequests(list)).toEqual({ all: 3, "needs-reply": 1, sent: 1, received: 2 });
  });

  test("shows only proposals waiting on the user under Needs your reply", () => {
    expect(filterByTab(list, "needs-reply").map((p) => p.id)).toEqual(["b1"]);
  });
});

describe("wording", () => {
  const received = normalizeBarterRequest(request(), "me");

  test("says what accepting commits the user to", () => {
    expect(describeStatusChange(received, "accepted")).toMatch(/give Tomatoes for 3 bags Maize/);
    expect(describeStatusChange(received, "rejected")).toMatch(/Kofi will see that you rejected/);
  });

  test("explains load and update failures", () => {
    expect(describeLoadError({ status: 500 })).toBe("We couldn't load your barter proposals. Please try again.");
    expect(describeLoadError(new TypeError("Failed to fetch"))).toMatch(/couldn't reach FarmBridge/);
    expect(describeUpdateError({ status: 400, message: "This barter request has already been resolved" })).toBe(
      "This barter request has already been resolved",
    );
    expect(describeUpdateError({ status: 500, message: "Internal server error" })).toBe(
      "We couldn't update this proposal. Please try again.",
    );
    expect(describeUpdateError({ status: 404 })).toMatch(/no longer exists/);
  });
});
