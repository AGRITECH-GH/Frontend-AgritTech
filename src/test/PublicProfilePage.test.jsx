/**
 * Acceptance tests for a user's public profile: who they are, their
 * figures, their listings and their latest reviews.
 */
import { render, screen, within } from "@testing-library/react";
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
      category: { name: "Vegetables" },
      images: [{ imageUrl: "https://img.test/tomatoes.jpg", isPrimary: true }],
    },
    { id: "l2", title: "Yellow maize", pricePerUnit: "9.5", unit: "KG", status: "ACTIVE", category: null, images: [] },
  ],
};

const REVIEWS = {
  reviews: [
    { id: "r1", rating: 5, comment: "Great tomatoes.", createdAt: "2026-11-20T10:00:00Z", reviewer: { fullName: "Kofi Boateng" } },
    { id: "r2", rating: 4, comment: "", createdAt: "2026-10-02T10:00:00Z", reviewer: null },
  ],
};

const renderProfile = (userId = "f1") =>
  render(
    <MemoryRouter initialEntries={[`/profile/${userId}`]}>
      <Routes>
        <Route path="/profile/:userId" element={<PublicProfile />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  profileService.getPublicProfile.mockResolvedValue(PROFILE);
  profileService.getPublicReviews.mockResolvedValue(REVIEWS);
});

afterEach(() => vi.clearAllMocks());

test("loads the profile and its latest five reviews for the user in the address", async () => {
  renderProfile("f1");
  expect(screen.getByText("Loading profile...")).toBeInTheDocument();
  await screen.findByRole("heading", { name: "ama mensah" });
  expect(profileService.getPublicProfile).toHaveBeenCalledWith("f1");
  expect(profileService.getPublicReviews).toHaveBeenCalledWith("f1", { page: 1, limit: 5 });
});

test("shows who they are", async () => {
  renderProfile();
  await screen.findByRole("heading", { name: "ama mensah" });
  expect(screen.getByText("Verified")).toBeInTheDocument();
  expect(screen.getByText("FARMER")).toBeInTheDocument();
  expect(screen.getByText("Ashanti")).toBeInTheDocument();
  expect(screen.getByText(/^Member since/)).toBeInTheDocument();
  expect(screen.getByText("A")).toBeInTheDocument();
});

test("shows a photo when they have one, and no badge when unverified", async () => {
  profileService.getPublicProfile.mockResolvedValue({
    ...PROFILE,
    profile: { ...PROFILE.profile, profilePhotoUrl: "https://img.test/ama.jpg", verificationBadge: false },
  });
  renderProfile();
  expect(await screen.findByRole("img", { name: "ama mensah" })).toHaveAttribute("src", "https://img.test/ama.jpg");
  expect(screen.queryByText("Verified")).not.toBeInTheDocument();
});

test("shows their figures, the rating to one decimal", async () => {
  renderProfile();
  await screen.findByRole("heading", { name: "ama mensah" });
  expect(screen.getByText("Total Listings").nextSibling).toHaveTextContent("4");
  expect(screen.getByText("Completed Sales").nextSibling).toHaveTextContent("12");
  expect(screen.getByText("Average Rating").nextSibling).toHaveTextContent("4.3");
  expect(screen.getByText("Reviews").nextSibling).toHaveTextContent("3");
});

test("lists their products, each opening its marketplace page", async () => {
  renderProfile();
  const tomatoes = await screen.findByRole("link", { name: /Fresh tomatoes/ });
  expect(tomatoes).toHaveAttribute("href", "/marketplace/l1");
  expect(tomatoes).toHaveTextContent("Vegetables");
  expect(tomatoes).toHaveTextContent("GH₵1,200.00 / CRATE");
  expect(within(tomatoes).getByRole("img")).toHaveAttribute("src", "https://img.test/tomatoes.jpg");

  const maize = screen.getByRole("link", { name: /Yellow maize/ });
  expect(maize).toHaveTextContent("Uncategorized");
  expect(maize).toHaveTextContent("No image");
  expect(maize).toHaveTextContent("GH₵9.50 / KG");
});

test("shows the latest reviews", async () => {
  renderProfile();
  await screen.findByRole("heading", { name: "ama mensah" });
  const [first, second] = screen.getAllByRole("article");
  expect(first).toHaveTextContent("Kofi Boateng");
  expect(first).toHaveTextContent("5.0");
  expect(first).toHaveTextContent("Great tomatoes.");
  expect(second).toHaveTextContent("Anonymous");
  expect(second).toHaveTextContent("No comment provided.");
});

test("says when there are no listings or reviews", async () => {
  profileService.getPublicProfile.mockResolvedValue({ ...PROFILE, portfolio: [] });
  profileService.getPublicReviews.mockResolvedValue({ reviews: [] });
  renderProfile();
  expect(await screen.findByText("No listings yet.")).toBeInTheDocument();
  expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
});

test("the profile still shows when the reviews fail to load", async () => {
  profileService.getPublicReviews.mockRejectedValue(new Error("down"));
  renderProfile();
  await screen.findByRole("heading", { name: "ama mensah" });
  expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
});

test("a failed profile load shows the error", async () => {
  profileService.getPublicProfile.mockRejectedValue(new Error("User not found"));
  renderProfile();
  expect(await screen.findByText("User not found")).toBeInTheDocument();
});

test("an empty answer says the profile wasn't found", async () => {
  profileService.getPublicProfile.mockResolvedValue({});
  renderProfile();
  expect(await screen.findByText("Profile not found.")).toBeInTheDocument();
});
