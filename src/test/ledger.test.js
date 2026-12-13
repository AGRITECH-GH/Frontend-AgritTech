/**
 * Unit tests for the ledger rules in lib/ledger.
 */
import {
  describeDateRange,
  fetchAllOrders,
  isAwaitingPayment,
  isCountedSale,
  listPageButtons,
  toLedgerEntry,
} from "@/lib/ledger";

describe("toLedgerEntry", () => {
  test("keeps every item when none says who sold it", () => {
    const entry = toLedgerEntry(
      { id: "o1", createdAt: "2026-05-01T08:10:00Z", totalPrice: 50, items: [{ productName: "Yam", quantity: 3, unit: "TUBER" }] },
      "f1",
    );

    expect(entry).toMatchObject({ name: "Yam", quantity: "3 tubers", totalPrice: 50 });
  });

  test("uses the order total when there are no items", () => {
    const entry = toLedgerEntry({ id: "o2", createdAt: "2026-05-01T08:10:00Z", totalPrice: "75.5", items: [] }, "f1");

    expect(entry).toMatchObject({ name: "Order", quantity: "", totalPrice: 75.5, status: "PENDING" });
  });

  test("shows the listing photo when there is one", () => {
    const entry = toLedgerEntry(
      {
        id: "o3",
        items: [{ quantityOrdered: "1", listing: { title: "Okra", images: [{ imageUrl: "https://img.test/okra.jpg", isPrimary: true }] } }],
      },
      "f1",
    );

    expect(entry.image).toBe("https://img.test/okra.jpg");
  });
});

describe("payment rules", () => {
  test("a cancelled order is neither a sale nor awaiting payment", () => {
    const cancelled = { status: "CANCELLED", paymentStatus: "PENDING" };
    expect(isCountedSale(cancelled)).toBe(false);
    expect(isAwaitingPayment(cancelled)).toBe(false);
  });

  test("a confirmed order counts once its payment succeeds", () => {
    expect(isCountedSale({ status: "CONFIRMED", paymentStatus: "SUCCESS" })).toBe(true);
    expect(isAwaitingPayment({ status: "CONFIRMED", paymentStatus: "FAILED" })).toBe(true);
  });
});

describe("fetchAllOrders", () => {
  test("stops at the last page the server reports", async () => {
    const getMyOrders = vi
      .fn()
      .mockResolvedValueOnce({ orders: [{ id: "a" }], pagination: { totalPages: 2 } })
      .mockResolvedValueOnce({ orders: [{ id: "b" }], pagination: { totalPages: 2 } });

    expect(await fetchAllOrders(getMyOrders)).toEqual([{ id: "a" }, { id: "b" }]);
    expect(getMyOrders).toHaveBeenCalledTimes(2);
  });

  test("asks once when the server sends no page count", async () => {
    const getMyOrders = vi.fn().mockResolvedValue({ data: [{ id: "a" }] });

    expect(await fetchAllOrders(getMyOrders)).toEqual([{ id: "a" }]);
    expect(getMyOrders).toHaveBeenCalledTimes(1);
  });
});

describe("listPageButtons", () => {
  test("lists every page up to five", () => {
    expect(listPageButtons(1, 4)).toEqual([1, 2, 3, 4]);
  });

  test("leaves gaps around the current page", () => {
    expect(listPageButtons(5, 10)).toEqual([1, "...", 4, 5, 6, "...", 10]);
    expect(listPageButtons(1, 10)).toEqual([1, 2, "...", 10]);
  });
});

describe("describeDateRange", () => {
  test("describes each kind of range", () => {
    expect(describeDateRange({ from: "", to: "" })).toBe("All dates");
    expect(describeDateRange({ from: "2026-11-01", to: "" })).toBe("From 1 Nov 2026");
    expect(describeDateRange({ from: "", to: "2026-11-30" })).toBe("Until 30 Nov 2026");
    expect(describeDateRange({ from: "2026-11-01", to: "2026-11-30" })).toBe("1 Nov 2026 – 30 Nov 2026");
  });
});
