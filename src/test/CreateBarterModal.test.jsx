/** The barter dialog can open already pointed at a listing chosen elsewhere. */
import { render, screen, waitFor } from "@testing-library/react";
import { barterService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import CreateBarterModal from "@/components/proposals/CreateBarterModal";

vi.mock("@/lib", () => ({
  barterService: { createBarterRequest: vi.fn() },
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
