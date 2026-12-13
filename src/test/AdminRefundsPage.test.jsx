/** Acceptance tests for the admin refunds page: what is owed, and recording that it was sent. */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import AdminRefunds from "@/pages/AdminRefunds";

vi.mock("@/lib", () => ({ adminService: { getRefunds: vi.fn(), markRefundSent: vi.fn() } }));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const REFUND = {
  id: "r1",
  amount: "30.1",
  status: "OWED",
  orderId: "cmorder0000abcd1234",
  createdAt: "2026-12-13T12:00:00Z",
  items: [{ id: "i1", listing: { title: "Tomatoes", seller: { fullName: "Ama Farms" } } }],
  order: {
    buyer: { fullName: "Kofi Boateng", email: "kofi@example.test" },
    payment: { paystackReference: "AGRI-1" },
  },
};
const SENT = { ...REFUND, status: "SENT", reference: "RF-9", sentAt: "2026-12-14T12:00:00Z", sentBy: { fullName: "Ada Owusu" } };

const reply = (refunds, owed) => ({
  refunds,
  owed,
  pagination: { total: refunds.length, page: 1, limit: 20, totalPages: 1 },
});
const NONE = { count: 0, amount: 0 };

let sent;
beforeEach(() => {
  vi.clearAllMocks();
  sent = false;
  adminService.getRefunds.mockImplementation(async ({ status }) => {
    if (status === "SENT") return reply(sent ? [SENT] : [], NONE);
    return sent ? reply([], NONE) : reply([REFUND], { count: 1, amount: 30.1 });
  });
  adminService.markRefundSent.mockImplementation(async () => {
    sent = true;
    return { buyerNotified: true };
  });
});

const renderPage = () => {
  render(
    <MemoryRouter>
      <AdminRefunds />
    </MemoryRouter>,
  );
  return userEvent.setup();
};
const openDialog = async (user) => {
  await user.click(await screen.findByRole("button", { name: /mark the refund for order/i }));
  return within(screen.getByRole("dialog"));
};

test("lists who is owed what, and the payment to refund", async () => {
  renderPage();

  expect(await screen.findByText("1 refund to send, GH₵30.10 in total.")).toBeInTheDocument();
  const row = within(screen.getAllByRole("row")[1]);
  for (const text of ["#ABCD1234", "Kofi Boateng", "kofi@example.test", "Tomatoes", "Sold by Ama Farms", "GH₵30.10", "AGRI-1"]) {
    expect(row.getByText(text)).toBeInTheDocument();
  }
});

test("marking one as sent needs its reference, then moves it to the sent list", async () => {
  const user = renderPage();
  const dialog = await openDialog(user);
  expect(dialog.getByText(/FarmBridge doesn't move the money/)).toBeInTheDocument();

  await user.click(dialog.getByRole("button", { name: "Mark as sent" }));
  expect(dialog.getByRole("alert")).toHaveTextContent("Enter the refund reference from Paystack.");
  expect(adminService.markRefundSent).not.toHaveBeenCalled();

  await user.type(dialog.getByLabelText("Refund reference"), " RF-9 ");
  await user.click(dialog.getByRole("button", { name: "Mark as sent" }));

  expect(await screen.findByText("Refund marked as sent. We emailed the buyer.")).toBeInTheDocument();
  expect(adminService.markRefundSent).toHaveBeenCalledWith("r1", "RF-9");
  expect(await screen.findByText("No refunds are waiting to be sent.")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Sent" }));
  expect(await screen.findByText("RF-9")).toBeInTheDocument();
  expect(screen.getByText("Ada Owusu")).toBeInTheDocument();
});

test("says when the buyer couldn't be emailed", async () => {
  adminService.markRefundSent.mockResolvedValue({ buyerNotified: false });
  const user = renderPage();
  const dialog = await openDialog(user);
  await user.type(dialog.getByLabelText("Refund reference"), "RF-9");
  await user.click(dialog.getByRole("button", { name: "Mark as sent" }));
  expect(await screen.findByText(/couldn't email the buyer/)).toBeInTheDocument();
});

test("keeps the dialog open with the reason when saving fails", async () => {
  adminService.markRefundSent.mockRejectedValue(new Error("This refund was already marked as sent"));
  const user = renderPage();
  const dialog = await openDialog(user);
  await user.type(dialog.getByLabelText("Refund reference"), "RF-9");
  await user.click(dialog.getByRole("button", { name: "Mark as sent" }));
  expect(await dialog.findByText("This refund was already marked as sent")).toBeInTheDocument();
});

test("a failed load can be tried again", async () => {
  adminService.getRefunds.mockRejectedValueOnce(new Error("offline"));
  const user = renderPage();
  await user.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Kofi Boateng")).toBeInTheDocument();
});
