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

describe("choosing what to barter for and making the offer", () => {
  const tomatoes = { id: "l1", title: "Fresh Tomatoes", owner: { id: "f1" }, location: "Kumasi", quantityAvailable: 20, unit: "crate" };
  const yam = { id: "l2", title: "White Yam", sellerId: "f3", quantity: 8 };
  const maize = { id: "o1", title: "Maize", seller: { id: "f2" }, unit: "KG", quantityAvailable: 50 };

  beforeEach(() => {
    listingsService.getListings.mockImplementation(async (params) => ({
      listings: params?.mine ? [maize] : [tomatoes, yam, maize],
    }));
  });

  const openAndChoose = async (user, title = "Fresh Tomatoes") => {
    await user.click(await screen.findByRole("button", { name: new RegExp(title) }));
    await screen.findByText("You want to exchange for:");
  };

  test("lists other farmers' listings and leaves out the farmer's own", async () => {
    render(<CreateBarterModal isOpen onClose={() => {}} />);

    expect(await screen.findByRole("heading", { name: "Create Barter Request" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /Fresh Tomatoes/ })).toHaveTextContent("Kumasi • 20 crate");
    expect(screen.getByRole("button", { name: /White Yam/ })).toHaveTextContent("Unknown location • 8 KG");
    expect(screen.queryByRole("button", { name: /Maize/ })).not.toBeInTheDocument();
    expect(listingsService.getListings).toHaveBeenCalledWith({ limit: 100 });
    expect(listingsService.getListings).toHaveBeenCalledWith({ limit: 100, ownerId: "f2", mine: true });
  });

  test("search narrows the list and says when nothing matches", async () => {
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={() => {}} />);
    await screen.findByRole("button", { name: /Fresh Tomatoes/ });

    await user.type(screen.getByLabelText("Search for an item to barter for"), "yam");
    expect(screen.getByRole("button", { name: /White Yam/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Fresh Tomatoes/ })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Search for an item to barter for"), "zzz");
    expect(screen.getByText("No listings found.")).toBeInTheDocument();
  });

  test("says when there is nothing to barter for", async () => {
    listingsService.getListings.mockResolvedValue({ listings: [] });
    render(<CreateBarterModal isOpen onClose={() => {}} />);
    expect(await screen.findByText("No listings available.")).toBeInTheDocument();
  });

  test("choosing a listing moves on to the offer, and Back returns", async () => {
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={() => {}} />);
    await openAndChoose(user);

    expect(screen.getByRole("heading", { name: "Specify Your Offer" })).toBeInTheDocument();
    expect(screen.getByText("Fresh Tomatoes")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Maize (50 KG)" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Create Barter Request" })).toBeInTheDocument();
  });

  test("asks for a listing and a quantity before sending", async () => {
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={() => {}} />);
    await openAndChoose(user);

    await user.click(screen.getByRole("button", { name: "Send Barter Request" }));
    expect(screen.getByText("Please select one of your listings.")).toBeInTheDocument();
    expect(screen.getByText("Quantity is required.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Offered quantity"), "0");
    await user.click(screen.getByRole("button", { name: "Send Barter Request" }));
    expect(screen.getByText("Quantity must be greater than 0.")).toBeInTheDocument();
    expect(barterService.createBarterRequest).not.toHaveBeenCalled();
  });

  test("sends the offer, closes and reports it", async () => {
    barterService.createBarterRequest.mockResolvedValue({ barterRequest: { id: "b1" } });
    const onClose = vi.fn();
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={onClose} onCreated={onCreated} />);
    await openAndChoose(user);

    await user.selectOptions(screen.getByLabelText("Listing you are offering"), "o1");
    await user.type(screen.getByLabelText("Offered quantity"), "12.5");
    await user.type(screen.getByLabelText("Message (optional)"), "  Fair swap?  ");
    await user.click(screen.getByRole("button", { name: "Send Barter Request" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ photosFailed: false }));
    expect(barterService.createBarterRequest).toHaveBeenCalledWith({
      targetListingId: "l1",
      offeredListingId: "o1",
      offeredQuantity: 12.5,
      message: "Fair swap?",
    });
    expect(barterService.uploadBarterImages).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  test("uploads the chosen photos to the new proposal", async () => {
    barterService.createBarterRequest.mockResolvedValue({ data: { barter: { id: "b2" } } });
    barterService.uploadBarterImages.mockResolvedValue({});
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={() => {}} onCreated={onCreated} initialTargetListing={tomatoes} />);

    await screen.findByRole("option", { name: /Maize/ });
    await user.selectOptions(screen.getByLabelText("Listing you are offering"), "o1");
    await user.type(screen.getByLabelText("Offered quantity"), "3");
    const photo = new File(["x"], "maize.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText(/image/i), photo);
    expect(screen.getByRole("img", { name: "maize.jpg" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Send Barter Request" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ photosFailed: false }));
    expect(barterService.uploadBarterImages).toHaveBeenCalledWith("b2", [photo]);
  });

  test("refuses more than three photos", async () => {
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={() => {}} initialTargetListing={tomatoes} />);
    await screen.findByText("You want to exchange for:");

    const photos = ["a", "b", "c", "d"].map((n) => new File(["x"], `${n}.jpg`, { type: "image/jpeg" }));
    await user.upload(screen.getByLabelText(/image/i), photos);
    expect(screen.getByText("You can upload up to 3 images.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  test("shows why sending failed and stays open", async () => {
    barterService.createBarterRequest.mockRejectedValue(new Error("Listing is no longer available"));
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={onClose} initialTargetListing={tomatoes} />);

    await screen.findByRole("option", { name: /Maize/ });
    await user.selectOptions(screen.getByLabelText("Listing you are offering"), "o1");
    await user.type(screen.getByLabelText("Offered quantity"), "3");
    await user.click(screen.getByRole("button", { name: "Send Barter Request" }));

    expect(await screen.findByText("Listing is no longer available")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Send Barter Request" })).toBeEnabled();
  });

  test("Cancel and the close button both close it", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<CreateBarterModal isOpen onClose={onClose} />);
    await screen.findByRole("button", { name: /Fresh Tomatoes/ });

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "Close modal" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test("renders nothing while closed and starts over when reopened", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CreateBarterModal isOpen onClose={() => {}} />);
    await openAndChoose(user);

    rerender(<CreateBarterModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<CreateBarterModal isOpen onClose={() => {}} />);
    expect(await screen.findByRole("heading", { name: "Create Barter Request" })).toBeInTheDocument();
  });
});

test("keeps the search when going back from the offer", async () => {
  listingsService.getListings.mockResolvedValue({ listings: [{ id: "l1", title: "Fresh Tomatoes", owner: { id: "f1" } }] });
  const user = userEvent.setup();
  render(<CreateBarterModal isOpen onClose={() => {}} />);
  await user.type(await screen.findByLabelText("Search for an item to barter for"), "tom");
  await user.click(await screen.findByRole("button", { name: /Fresh Tomatoes/ }));
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByLabelText("Search for an item to barter for")).toHaveValue("tom");
});
