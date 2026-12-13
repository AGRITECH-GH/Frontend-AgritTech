/** The create barter form: choosing a listing, making the offer, sending it. */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { barterService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import CreateBarterModal from "@/components/proposals/CreateBarterModal";

vi.mock("@/lib", () => ({
  barterService: { createBarterRequest: vi.fn(), uploadBarterImages: vi.fn() },
  listingsService: { getListings: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const tomatoes = { id: "l1", title: "Fresh Tomatoes", sellerId: "f1", location: "Kumasi", quantityAvailable: 20, unit: "CRATE" };
const yam = { id: "l2", title: "White Yam", seller: { id: "f3" }, quantity: 8 };
const maize = { id: "o1", title: "Maize", sellerId: "f2", unit: "KG", quantityAvailable: 50, status: "ACTIVE" };
const soldBeans = { id: "o2", title: "Beans", sellerId: "f2", unit: "BAG", quantityAvailable: 0, status: "SOLD" };

const fakeListings = (all = [tomatoes, yam, maize], own = [maize, soldBeans]) =>
  listingsService.getListings.mockImplementation(async (params) => {
    if (params?.mine) return { listings: own };
    const q = params?.search?.toLowerCase();
    return { listings: q ? all.filter((l) => l.title.toLowerCase().includes(q)) : all };
  });

beforeEach(() => {
  useAuth.mockReturnValue({ user: { id: "f2", role: "FARMER" } });
  fakeListings();
});

afterEach(() => vi.clearAllMocks());

const renderModal = (props = {}) =>
  render(
    <MemoryRouter>
      <CreateBarterModal isOpen onClose={() => {}} {...props} />
    </MemoryRouter>,
  );

const choose = async (user, title = "Fresh Tomatoes") => {
  await user.click(await screen.findByRole("button", { name: new RegExp(title) }));
  await screen.findByText("You want to exchange for:");
};

const fillOffer = async (user, quantity = "12.5") => {
  await screen.findByRole("option", { name: "Maize (50 kg)" });
  await user.selectOptions(screen.getByLabelText("Listing you are offering"), "o1");
  await user.type(screen.getByLabelText("Offered quantity"), quantity);
  await user.type(screen.getByLabelText("How much you want"), "4");
};

test("opens on the offer for a listing chosen elsewhere", async () => {
  renderModal({ initialTargetListing: { id: "l1", title: "Fresh Tomatoes" } });
  expect(await screen.findByRole("dialog", { name: "Make your offer" })).toBeInTheDocument();
  expect(screen.getByText("Fresh Tomatoes")).toBeInTheDocument();
});

test("lists other farmers' listings with readable units", async () => {
  renderModal();
  expect(await screen.findByRole("dialog", { name: "Choose what you'd like" })).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: /Fresh Tomatoes/ })).toHaveTextContent("Kumasi · 20 crates available");
  expect(screen.getByRole("button", { name: /White Yam/ })).toHaveTextContent(/^White Yam8 available$/);
  expect(screen.queryByRole("button", { name: /Maize/ })).not.toBeInTheDocument();
});

test("searches on the server as the farmer types", async () => {
  const user = userEvent.setup();
  renderModal();
  await screen.findByRole("button", { name: /Fresh Tomatoes/ });

  await user.type(screen.getByLabelText("Search for an item to barter for"), "yam");
  expect(await screen.findByRole("button", { name: /White Yam/ })).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("button", { name: /Fresh Tomatoes/ })).not.toBeInTheDocument());
  expect(listingsService.getListings).toHaveBeenCalledWith({ limit: 100, search: "yam" });

  await user.type(screen.getByLabelText("Search for an item to barter for"), "zzz");
  expect(await screen.findByText("No listings match “yamzzz”. Try another word.")).toBeInTheDocument();
});

test("says when nobody else has anything up", async () => {
  fakeListings([], [maize]);
  renderModal();
  expect(await screen.findByText("No other farmers have listings up right now.")).toBeInTheDocument();
});

test("says when the listings couldn't load and tries again", async () => {
  listingsService.getListings.mockRejectedValue(Object.assign(new Error("boom"), { status: 500 }));
  const user = userEvent.setup();
  renderModal();

  expect(await screen.findByText("We couldn't load the listings. Please try again.")).toBeInTheDocument();
  expect(screen.queryByText(/No other farmers/)).not.toBeInTheDocument();

  fakeListings();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("button", { name: /Fresh Tomatoes/ })).toBeInTheDocument();
});

test("offers only the farmer's active listings", async () => {
  const user = userEvent.setup();
  renderModal();
  await choose(user);

  expect(await screen.findByRole("option", { name: "Maize (50 kg)" })).toBeInTheDocument();
  expect(screen.queryByRole("option", { name: /Beans/ })).not.toBeInTheDocument();
});

test("points to adding a listing when there's nothing to offer", async () => {
  fakeListings([tomatoes], [soldBeans]);
  renderModal({ initialTargetListing: tomatoes });

  expect(await screen.findByRole("link", { name: "Add a listing" })).toHaveAttribute("href", "/farmer/inventory/add-product");
  expect(screen.getByRole("button", { name: "Send offer" })).toBeDisabled();
});

test("choosing a listing moves on, and Back keeps the search", async () => {
  const user = userEvent.setup();
  renderModal();
  await user.type(await screen.findByLabelText("Search for an item to barter for"), "tom");
  await choose(user);

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByLabelText("Search for an item to barter for")).toHaveValue("tom");
  expect(await screen.findByRole("button", { name: /Fresh Tomatoes/ })).toHaveAttribute("aria-pressed", "true");
});

test("asks for a listing and an amount, and focuses the first problem", async () => {
  const user = userEvent.setup();
  renderModal({ initialTargetListing: tomatoes });
  await screen.findByRole("option", { name: "Maize (50 kg)" });

  await user.click(screen.getByRole("button", { name: "Send offer" }));
  const listing = screen.getByLabelText("Listing you are offering");
  expect(screen.getByLabelText("How much you want")).toHaveFocus();
  expect(screen.getByText("Enter how much you want.")).toBeInTheDocument();
  expect(listing).toHaveAccessibleDescription("Choose one of your listings to offer.");
  expect(screen.getByLabelText("Offered quantity")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByText("Enter how much you're offering.")).toBeInTheDocument();
  expect(barterService.createBarterRequest).not.toHaveBeenCalled();
});

test("shows the unit and won't offer more than the farmer has", async () => {
  const user = userEvent.setup();
  renderModal({ initialTargetListing: tomatoes });
  await fillOffer(user, "60");

  expect(screen.getByText("kg")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Send offer" }));
  expect(screen.getByText("You have 50 kg of Maize.")).toBeInTheDocument();
  expect(screen.getByText("That's more than you have. You can offer up to 50 kg.")).toBeInTheDocument();
  expect(screen.getByLabelText("Offered quantity")).toHaveFocus();

  await user.clear(screen.getByLabelText("Offered quantity"));
  await user.type(screen.getByLabelText("Offered quantity"), "abc");
  await user.click(screen.getByRole("button", { name: "Send offer" }));
  expect(screen.getByText("Enter a number greater than 0.")).toBeInTheDocument();
  expect(barterService.createBarterRequest).not.toHaveBeenCalled();
});

test("sends the offer, closes and reports it", async () => {
  barterService.createBarterRequest.mockResolvedValue({ barterRequest: { id: "b1" } });
  const onClose = vi.fn();
  const onCreated = vi.fn();
  const user = userEvent.setup();
  renderModal({ onClose, onCreated });
  await choose(user);
  await fillOffer(user);
  await user.type(screen.getByLabelText("Message (optional)"), "  Fair swap?  ");
  await user.click(screen.getByRole("button", { name: "Send offer" }));

  await waitFor(() => expect(onCreated).toHaveBeenCalled());
  expect(barterService.createBarterRequest).toHaveBeenCalledWith({
    targetListingId: "l1",
    offeredListingId: "o1",
    offeredQuantity: 12.5,
    requestedQuantity: 4,
    message: "Fair swap?",
  });
  expect(barterService.uploadBarterImages).not.toHaveBeenCalled();
  expect(onClose).toHaveBeenCalled();
});

test("doesn't ask for photos the server can't take yet", async () => {
  renderModal({ initialTargetListing: tomatoes });
  await screen.findByRole("option", { name: "Maize (50 kg)" });
  expect(screen.queryByLabelText(/image|photo/i)).not.toBeInTheDocument();
});

test.each([
  [{ status: 400, message: "This listing is no longer available" }, "That listing isn't available any more. Choose another one."],
  [{ status: 404, message: "Offered listing not found" }, "The listing you're offering isn't available any more. Choose another one."],
  [{ status: 400, message: "targetListingId is required" }, "We couldn't send your offer. Please try again."],
  [{ message: "Failed to fetch" }, "We couldn't reach FarmBridge. Check your connection and try again."],
])("explains a failed send (%o) and stays open", async (error, shown) => {
  barterService.createBarterRequest.mockRejectedValue(Object.assign(new Error(error.message), error));
  const onClose = vi.fn();
  const user = userEvent.setup();
  renderModal({ onClose, initialTargetListing: tomatoes });
  await fillOffer(user, "3");
  await user.click(screen.getByRole("button", { name: "Send offer" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(shown);
  expect(onClose).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Send offer" })).toBeEnabled();
});

test("Cancel and Escape close it; clicking outside doesn't", async () => {
  const onClose = vi.fn();
  const user = userEvent.setup();
  renderModal({ onClose });
  await screen.findByRole("button", { name: /Fresh Tomatoes/ });

  await user.click(document.body);
  expect(onClose).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(2);
});

test("Escape does nothing while the offer is sending", async () => {
  let finish;
  barterService.createBarterRequest.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const onClose = vi.fn();
  const user = userEvent.setup();
  renderModal({ onClose, initialTargetListing: tomatoes });
  await fillOffer(user, "3");
  await user.click(screen.getByRole("button", { name: "Send offer" }));

  expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await user.keyboard("{Escape}");
  expect(onClose).not.toHaveBeenCalled();
  await act(async () => finish({}));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("renders nothing while closed and starts over when reopened", async () => {
  const user = userEvent.setup();
  const { rerender } = renderModal();
  await choose(user);

  rerender(<MemoryRouter><CreateBarterModal isOpen={false} onClose={() => {}} /></MemoryRouter>);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  rerender(<MemoryRouter><CreateBarterModal isOpen onClose={() => {}} /></MemoryRouter>);
  expect(await screen.findByRole("dialog", { name: "Choose what you'd like" })).toBeInTheDocument();
});
