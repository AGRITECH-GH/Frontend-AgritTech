/** Acceptance tests for the admin's queue of listings waiting to go live. */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import AdminListingReviews from "@/pages/AdminListingReviews";

vi.mock("@/lib", () => ({
  adminService: { getListingsToReview: vi.fn(), approveListing: vi.fn(), rejectListing: vi.fn() },
}));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const UPDATED_AT = "2026-12-13T12:00:00.000Z";
const YAMS = {
  id: "l1",
  title: "Yams",
  description: "Fresh from Ho",
  pricePerUnit: "5",
  quantityAvailable: "20",
  unit: "KG",
  location: "Ho",
  listingType: "SELL",
  updatedAt: UPDATED_AT,
  category: { name: "Tubers" },
  seller: { id: "f1", fullName: "Ama Farms", email: "ama@example.test" },
  images: [{ imageUrl: "https://img.test/1.jpg" }, { imageUrl: "https://img.test/2.jpg" }],
};

const queueHolds = (...listings) =>
  adminService.getListingsToReview.mockResolvedValue({
    listings,
    pagination: { total: listings.length, page: 1, limit: 10, totalPages: listings.length ? 1 : 0 },
  });

beforeEach(() => {
  vi.clearAllMocks();
  queueHolds(YAMS);
});

const renderPage = async () => {
  render(
    <MemoryRouter>
      <AdminListingReviews />
    </MemoryRouter>,
  );
  await screen.findByRole("article", { name: "Yams" });
  return userEvent.setup();
};

test("shows everything buyers would see", async () => {
  await renderPage();
  const card = within(screen.getByRole("article", { name: "Yams" }));
  for (const text of ["Fresh from Ho", "Ama Farms (ama@example.test)", "Tubers", "GH₵5.00 / kg", "20 kg", "Ho"]) {
    expect(card.getByText(text)).toBeInTheDocument();
  }
  expect(card.getAllByRole("img")).toHaveLength(2);
  expect(screen.getByText("1 listing to review, longest waiting first.")).toBeInTheDocument();
});

test("approves the version that was reviewed", async () => {
  adminService.approveListing.mockImplementation(async () => queueHolds());
  const user = await renderPage();
  await user.click(screen.getByRole("button", { name: "Approve Yams" }));

  expect(await screen.findByText("No listings are waiting.")).toBeInTheDocument();
  expect(adminService.approveListing).toHaveBeenCalledWith("l1", UPDATED_AT);
  expect(screen.getByRole("status")).toHaveTextContent('"Yams" is approved. We told the seller.');
});

test("a listing that changed meanwhile is loaded again, not approved", async () => {
  adminService.approveListing.mockImplementation(async () => {
    queueHolds({ ...YAMS, description: "Now something else" });
    throw Object.assign(new Error("This listing has changed since you opened it. Check it again."), { status: 409 });
  });
  const user = await renderPage();
  await user.click(screen.getByRole("button", { name: "Approve Yams" }));

  expect(await screen.findByText("Now something else")).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("has changed since you opened it");
});

test("sending one back needs a reason", async () => {
  adminService.rejectListing.mockImplementation(async () => queueHolds());
  const user = await renderPage();
  await user.click(screen.getByRole("button", { name: "Send back Yams" }));
  const dialog = within(screen.getByRole("dialog"));

  await user.click(dialog.getByRole("button", { name: "Send back" }));
  expect(dialog.getByRole("alert")).toHaveTextContent("Tell the seller what to correct.");

  await user.type(dialog.getByLabelText("Reason"), " Blurry photo ");
  await user.click(dialog.getByRole("button", { name: "Send back" }));
  expect(await screen.findByText("No listings are waiting.")).toBeInTheDocument();
  expect(adminService.rejectListing).toHaveBeenCalledWith("l1", "Blurry photo");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
