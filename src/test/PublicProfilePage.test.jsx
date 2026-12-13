/**
 * Acceptance tests for a user's public profile: who they are, their
 * figures, their listings and their latest reviews.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { profileService } from "@/lib";
import PublicProfile from "@/pages/PublicProfile";

vi.mock("@/lib", async (importOriginal) => ({
  ...(await importOriginal()),
  profileService: { getPublicProfile: vi.fn(), getPublicReviews: vi.fn() },
}));
vi.mock("@/components/marketplace/navbar/MarketplaceNavbar", () => ({ default: () => <nav aria-label="site" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const PROFILE = {
  profile: {
    id: "f1",
    fullName: "ama mensah",
    role: "FARMER",
    region: "Ashanti",
    profilePhotoUrl: null,
    verificationBadge: true,
    createdAt: "2025-03-04T10:00:00Z",
  },
  stats: { totalListings: 4, completedSales: 12, averageRating: 4.333, totalReviews: 3 },
  portfolio: [
    {
      id: "l1",
      title: "Fresh tomatoes",
      pricePerUnit: 1200,
      unit: "CRATE",
      status: "ACTIVE",
      quantityAvailable: 80,
      category: { name: "Vegetables" },
      images: [{ imageUrl: "https://img.test/tomatoes.jpg", isPrimary: true }],
    },
    { id: "l2", title: "Yellow maize", pricePerUnit: "9.5", unit: "KG", status: "ACTIVE", quantityAvailable: 200, category: null, images: [] },
    { id: "l3", title: "Groundnuts draft", pricePerUnit: 310, unit: "BAG", status: "PAUSED", quantityAvailable: 4, images: [] },
    { id: "l4", title: "Plantain", pricePerUnit: 35, unit: "BUNCH", status: "ACTIVE", quantityAvailable: 0, images: [] },
  ],
};

const REVIEWS = {
  reviews: [
    { id: "r1", rating: 5, comment: "Great tomatoes.", createdAt: "2026-11-20T10:00:00Z", reviewer: { fullName: "Kofi Boateng" } },
    { id: "r2", rating: 4, comment: "", createdAt: "2026-10-02T10:00:00Z", reviewer: null },
  ],
  pagination: { total: 2, page: 1, limit: 5, totalPages: 1 },
};

const renderProfile = (userId = "f1") =>
  render(
    <MemoryRouter initialEntries={[`/profile/${userId}`]}>
      <Routes>
        <Route path="/profile/:userId" element={<PublicProfile />} />
      </Routes>
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("heading", { level: 1, name: "ama mensah" });
const figure = (label) => within(screen.getByRole("region", { name: "Figures" })).getByText(label).parentElement;
const withStatus = (status, message) => Object.assign(new Error(message), { status });

beforeEach(() => {
  profileService.getPublicProfile.mockResolvedValue(PROFILE);
  profileService.getPublicReviews.mockResolvedValue(REVIEWS);
});

afterEach(() => vi.clearAllMocks());

test("loads the profile and the first page of reviews, announcing that it's loading", async () => {
  renderProfile("f1");
  expect(screen.getByRole("status", { name: "Loading profile" })).toBeInTheDocument();
  await loaded();
  expect(profileService.getPublicProfile).toHaveBeenCalledWith("f1");
  expect(profileService.getPublicReviews).toHaveBeenCalledWith("f1", { page: 1, limit: 5 });
  await waitFor(() => expect(document.title).toBe("ama mensah, farmer in Ashanti | FarmBridge"));
});

test("says who they are in words", async () => {
  renderProfile();
  await loaded();
  expect(screen.getByText("ID checked by FarmBridge")).toBeInTheDocument();
  expect(screen.getByText("Farmer")).toBeInTheDocument();
  expect(screen.getByText("Ashanti")).toBeInTheDocument();
  expect(screen.getByText("On FarmBridge since 4 Mar 2025")).toBeInTheDocument();
});

test("a buyer's badge vouches for their email, and they get no seller sections", async () => {
  profileService.getPublicProfile.mockResolvedValue({
    profile: { ...PROFILE.profile, role: "BUYER", profilePhotoUrl: "https://img.test/ama.jpg" },
    stats: { totalListings: 0, completedSales: 0, averageRating: 0, totalReviews: 0 },
    portfolio: [],
  });
  renderProfile();
  await loaded();
  expect(screen.getByText("Email verified")).toBeInTheDocument();
  expect(screen.getByText("Buyer")).toBeInTheDocument();
  expect(document.querySelector('img[src="https://img.test/ama.jpg"]')).toBeInTheDocument();
  expect(screen.queryByText("Listings for sale")).not.toBeInTheDocument();
  expect(screen.queryByText("Completed sales")).not.toBeInTheDocument();
});

test("no badge when they aren't verified", async () => {
  profileService.getPublicProfile.mockResolvedValue({ ...PROFILE, profile: { ...PROFILE.profile, verificationBadge: false } });
  renderProfile();
  await loaded();
  expect(screen.queryByText("ID checked by FarmBridge")).not.toBeInTheDocument();
});

test("counts only listings for sale, and gives the rating with how many reviews it's from", async () => {
  renderProfile();
  await loaded();
  expect(figure("Listings for sale")).toHaveTextContent("2");
  expect(figure("Completed sales")).toHaveTextContent("12");
  expect(screen.getByLabelText("Rated 4.3 out of 5")).toBeInTheDocument();
  expect(figure("Rating")).toHaveTextContent("from 3 reviews");
});

test("no reviews reads as no ratings, not a rating of zero", async () => {
  profileService.getPublicProfile.mockResolvedValue({ ...PROFILE, stats: { ...PROFILE.stats, averageRating: 0, totalReviews: 0 } });
  renderProfile();
  await loaded();
  expect(figure("Rating")).toHaveTextContent("No ratings yet");
  expect(figure("Rating")).not.toHaveTextContent("0.0");
});

test("lists only what's for sale, each opening its marketplace page", async () => {
  renderProfile();
  await loaded();
  const listings = screen.getByRole("region", { name: "Listings for sale" });
  const tomatoes = within(listings).getByRole("link", { name: /Fresh tomatoes/ });
  expect(tomatoes).toHaveAttribute("href", "/marketplace/l1");
  expect(tomatoes).toHaveTextContent("Vegetables");
  expect(tomatoes).toHaveTextContent("GH₵1,200.00 / crate");
  expect(tomatoes.querySelector("img")).toHaveAttribute("alt", "");

  const maize = within(listings).getByRole("link", { name: /Yellow maize/ });
  expect(maize).toHaveTextContent("GH₵9.50 / kg");
  expect(maize).not.toHaveTextContent("Uncategorized");

  expect(within(listings).queryByText("Groundnuts draft")).not.toBeInTheDocument();
  expect(within(listings).queryByText("Plantain")).not.toBeInTheDocument();
});

test("a farmer with nothing for sale says so", async () => {
  profileService.getPublicProfile.mockResolvedValue({ ...PROFILE, portfolio: [PROFILE.portfolio[2]] });
  renderProfile();
  await loaded();
  expect(screen.getByRole("region", { name: "Listings for sale" })).toHaveTextContent("Nothing for sale right now.");
});

test("shows reviews without filler", async () => {
  renderProfile();
  await loaded();
  const [first, second] = screen.getAllByRole("article");
  expect(first).toHaveTextContent("Kofi Boateng");
  expect(first).toHaveTextContent("20 Nov 2026");
  expect(within(first).getByLabelText("Rated 5.0 out of 5")).toBeInTheDocument();
  expect(first).toHaveTextContent("Great tomatoes.");
  expect(second).toHaveTextContent("A FarmBridge user");
  expect(second).not.toHaveTextContent("No comment provided.");
  expect(screen.queryByRole("button", { name: "Show more reviews" })).not.toBeInTheDocument();
});

test("more reviews load a page at a time", async () => {
  profileService.getPublicReviews
    .mockResolvedValueOnce({ ...REVIEWS, pagination: { totalPages: 2 } })
    .mockResolvedValueOnce({ reviews: [{ id: "r9", rating: 3, comment: "Late.", reviewer: { fullName: "Esi" } }] });
  const user = userEvent.setup();
  renderProfile();
  await loaded();

  await user.click(screen.getByRole("button", { name: "Show more reviews" }));
  expect(profileService.getPublicReviews).toHaveBeenLastCalledWith("f1", { page: 2, limit: 5 });
  expect(await screen.findByText("Late.")).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(3);
  expect(screen.queryByRole("button", { name: "Show more reviews" })).not.toBeInTheDocument();
});

test("if more reviews fail, it says so and they can be tried again", async () => {
  profileService.getPublicReviews
    .mockResolvedValueOnce({ ...REVIEWS, pagination: { totalPages: 2 } })
    .mockRejectedValueOnce(new Error("down"));
  const user = userEvent.setup();
  renderProfile();
  await loaded();
  await user.click(screen.getByRole("button", { name: "Show more reviews" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load more reviews.");
  expect(screen.getByRole("button", { name: "Show more reviews" })).toBeEnabled();
});

test("the profile still shows when the reviews fail to load", async () => {
  profileService.getPublicReviews.mockRejectedValue(new Error("down"));
  renderProfile();
  await loaded();
  expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
});

test.each([
  ["a 404", () => profileService.getPublicProfile.mockRejectedValue(withStatus(404, "User not found"))],
  ["an empty answer", () => profileService.getPublicProfile.mockResolvedValue({})],
])("%s shows a not-found page with a way back", async (_, arrange) => {
  arrange();
  renderProfile();
  expect(await screen.findByRole("heading", { name: "We couldn't find this profile" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Browse the marketplace" })).toHaveAttribute("href", "/marketplace");
});

test("any other failure says so in plain words and can be tried again", async () => {
  profileService.getPublicProfile.mockRejectedValueOnce(withStatus(500, "Internal server error"));
  const user = userEvent.setup();
  renderProfile();
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("We couldn't load this profile.");
  expect(alert).not.toHaveTextContent("Internal server error");

  await user.click(within(alert).getByRole("button", { name: "Try again" }));
  await loaded();
});

test("dates read the same in every browser", async () => {
  profileService.getPublicReviews.mockResolvedValue({
    reviews: [{ id: "r1", rating: 4, comment: "", createdAt: "2026-09-12T10:00:00Z", reviewer: null }],
  });
  renderProfile();
  await loaded();
  expect(screen.getByRole("article")).toHaveTextContent("12 Sep 2026");
});
