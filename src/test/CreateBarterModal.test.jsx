/** The barter dialog can open already pointed at a listing chosen elsewhere. */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { barterService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import CreateBarterModal from "@/components/proposals/CreateBarterModal";

vi.mock("@/lib", () => ({
  barterService: { createBarterRequest: vi.fn(), uploadBarterImages: vi.fn() },
  listingsService: { getListings: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

beforeEach(() => {
  useAuth.mockReturnValue({ user: { id: "f2", role: "FARMER" } });
  listingsService.getListings.mockResolvedValue({ listings: [] });
});

afterEach(() => vi.clearAllMocks());

test("opens on the offer details for the given listing", async () => {
  render(
    <CreateBarterModal
      isOpen
      onClose={() => {}}
      initialTargetListing={{ id: "l1", title: "Fresh Tomatoes" }}
    />,
  );

  expect(await screen.findByText("You want to exchange for:")).toBeInTheDocument();
  expect(screen.getByText("Fresh Tomatoes")).toBeInTheDocument();
  await waitFor(() => expect(listingsService.getListings).toHaveBeenCalled());
  expect(barterService.createBarterRequest).not.toHaveBeenCalled();
});

test("without a listing it starts by choosing one", async () => {
  render(<CreateBarterModal isOpen onClose={() => {}} />);

  await waitFor(() => expect(listingsService.getListings).toHaveBeenCalled());
  expect(screen.queryByText("You want to exchange for:")).not.toBeInTheDocument();
});

test("closes and says the photos failed when the proposal was sent without them", async () => {
  listingsService.getListings.mockImplementation(async (params) => ({
    listings: params?.mine ? [{ id: "o1", title: "Maize", seller: { id: "f2" }, unit: "KG", quantityAvailable: 50 }] : [],
  }));
  barterService.createBarterRequest.mockResolvedValue({ barterRequest: { id: "b9" } });
  barterService.uploadBarterImages.mockRejectedValue(new Error("Not found"));
  const onCreated = vi.fn();
  const onClose = vi.fn();
  const user = userEvent.setup();
  render(
    <CreateBarterModal isOpen onClose={onClose} onCreated={onCreated} initialTargetListing={{ id: "l1", title: "Fresh Tomatoes" }} />,
  );

  await screen.findByRole("option", { name: /Maize/ });
  await user.selectOptions(screen.getByLabelText("Listing you are offering"), "o1");
  await user.type(screen.getByLabelText("Offered quantity"), "10");
  await user.upload(screen.getByLabelText(/photo|image/i), new File(["x"], "maize.jpg", { type: "image/jpeg" }));
  await user.click(screen.getByRole("button", { name: "Send Barter Request" }));

  await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ photosFailed: true }));
  expect(barterService.createBarterRequest).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalled();
});
