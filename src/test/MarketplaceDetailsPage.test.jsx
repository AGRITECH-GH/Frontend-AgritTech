/**
 * Acceptance tests for the public listing details page.
 * Services, auth and toasts are faked; the site chrome is stubbed.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { addGuestCartItem, cartService, listingsService } from "@/lib";
import * as chatService from "@/lib/chatService";
import { useAuth } from "@/context/useAuth";
import { useToast } from "@/context/useToast";
import MarketplaceDetails from "@/pages/MarketplaceDetails";

vi.mock("@/lib", () => ({
    listingsService: { getListingById: vi.fn(), getListings: vi.fn() },
    cartService: { addItemToCart: vi.fn() },
    addGuestCartItem: vi.fn(),
}));
vi.mock("@/lib/chatService", () => ({ getOrCreateConversation: vi.fn() }));
vi.mock("@/lib/negotiationsService", () => ({ makeOffer: vi.fn() }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/useToast", () => ({ useToast: vi.fn() }));
vi.mock("@/components/Navbar", () => ({ default: () => <nav aria-label="site" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const LISTING = {
    id: "l1",
    title: "Fresh Tomatoes",
    description: "Ripe Roma tomatoes from Techiman.",
    pricePerUnit: "12.50",
    unit: "KG",
    quantityAvailable: "120",
    minimumOrderQty: "5",
    negotiable: true,
    location: "Techiman",
    harvestDate: "2026-01-05T00:00:00Z",
    createdAt: "2026-01-06T00:00:00Z",
    status: "ACTIVE",
    category: { id: "c-veg", name: "Vegetables" },
    seller: { id: "s1", fullName: "Kwame Asante", email: "kwame@example.test" },
    images: [{ url: "https://files.test/tomato.jpg" }],
};

const SIMILAR = [
    { id: "l1", title: "Fresh Tomatoes", pricePerUnit: "12.50" },
    { id: "l2", title: "Garden Eggs", pricePerUnit: "8", location: "Kumasi" },
    { id: "l3", title: "Okra", pricePerUnit: "6" },
];

const toast = { success: vi.fn(), error: vi.fn() };

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderDetails = async ({ listing = LISTING, similar = SIMILAR, user = null } = {}) => {
    useAuth.mockReturnValue({ user });
    listingsService.getListingById.mockResolvedValue({ listing });
    listingsService.getListings.mockResolvedValue({ listings: similar });
    render(
        <MemoryRouter initialEntries={["/marketplace/l1"]}>
            <Routes>
                <Route path="/marketplace/:id" element={<MarketplaceDetails />} />
                <Route path="*" element={<LocationProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    await screen.findByRole("heading", { level: 1 });
};

const buyer = { id: "b1", role: "BUYER" };
const quantityBox = () => screen.getByRole("spinbutton");
const sectionFor = (heading) => screen.getByRole("heading", { name: heading }).parentElement;

beforeEach(() => {
    useToast.mockReturnValue(toast);
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("Marketplace details: listing", () => {
    test("shows the listing's title, price, stock and seller", async () => {
        await renderDetails();

        expect(listingsService.getListingById).toHaveBeenCalledWith("l1");
        expect(screen.getByRole("heading", { level: 1, name: "Fresh Tomatoes" })).toBeInTheDocument();
        expect(screen.getByText("GH₵12.50")).toBeInTheDocument();
        expect(screen.getByText("per KG")).toBeInTheDocument();
        expect(screen.getByText("In Stock")).toBeInTheDocument();
        expect(screen.getByText("Price Negotiable")).toBeInTheDocument();
        expect(within(sectionFor("Seller Information")).getByText("Kwame Asante")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /View Profile/ })).toHaveAttribute("href", "/profile/s1");
        expect(screen.getByText("Ripe Roma tomatoes from Techiman.")).toBeInTheDocument();
    });

    test("lists the specifications it has", async () => {
        await renderDetails();
        const specs = sectionFor("Product Specifications");

        expect(within(specs).getByText("Available Stock").nextElementSibling).toHaveTextContent("120 KG");
        expect(within(specs).getByText("Min Order").nextElementSibling).toHaveTextContent("5 KG");
        expect(within(specs).getByText("Category").nextElementSibling).toHaveTextContent("Vegetables");
        expect(within(specs).getByText("Harvest Date")).toBeInTheDocument();
    });

    test("shows similar products from the same category, without this one", async () => {
        await renderDetails();

        await waitFor(() =>
            expect(listingsService.getListings).toHaveBeenCalledWith({ category: "c-veg", limit: 8 }),
        );
        const similar = sectionFor("Similar Commodities");
        expect(await within(similar).findByRole("link", { name: /Garden Eggs/ })).toHaveAttribute(
            "href",
            "/marketplace/l2",
        );
        expect(within(similar).queryByText("Fresh Tomatoes")).not.toBeInTheDocument();
    });

    test("says when there are no similar products", async () => {
        await renderDetails({ similar: [] });

        expect(await screen.findByText("No similar products found.")).toBeInTheDocument();
    });

    test("an out-of-stock listing has no In Stock badge", async () => {
        await renderDetails({ listing: { ...LISTING, quantityAvailable: "0" } });

        expect(screen.queryByText("In Stock")).not.toBeInTheDocument();
    });

    test("a listing without a description says so", async () => {
        await renderDetails({ listing: { ...LISTING, description: "" } });

        expect(screen.getByText("No description provided by seller.")).toBeInTheDocument();
    });

    test("shows why the listing failed to load", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        useAuth.mockReturnValue({ user: null });
        listingsService.getListingById.mockRejectedValue(new Error("Listing not found"));
        render(
            <MemoryRouter initialEntries={["/marketplace/l1"]}>
                <Routes>
                    <Route path="/marketplace/:id" element={<MarketplaceDetails />} />
                </Routes>
            </MemoryRouter>,
        );

        expect(await screen.findByText("Listing not found")).toBeInTheDocument();
        vi.restoreAllMocks();
    });
});

describe("Marketplace details: buying", () => {
    test("a signed-in buyer adds the chosen quantity to their cart", async () => {
        cartService.addItemToCart.mockResolvedValue({});
        await renderDetails({ user: buyer });

        await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
        await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
        await userEvent.click(screen.getByRole("button", { name: /Add to Cart/ }));

        expect(cartService.addItemToCart).toHaveBeenCalledWith({ listingId: "l1", quantity: 3 });
        expect(toast.success).toHaveBeenCalledWith("Added to cart!", expect.anything());
    });

    test("a guest's item goes into the guest cart", async () => {
        await renderDetails();

        await userEvent.click(screen.getByRole("button", { name: /Add to Cart/ }));

        expect(addGuestCartItem).toHaveBeenCalledWith("l1", 1, expect.objectContaining({ id: "l1" }));
        expect(cartService.addItemToCart).not.toHaveBeenCalled();
    });

    test("quantity never goes below 1 with the minus button", async () => {
        await renderDetails();

        await userEvent.click(screen.getByRole("button", { name: "Decrease quantity" }));

        expect(quantityBox()).toHaveValue(1);
    });

    test("rejects a quantity of zero", async () => {
        await renderDetails({ user: buyer });

        await userEvent.clear(quantityBox());
        await userEvent.type(quantityBox(), "0");
        await userEvent.click(screen.getByRole("button", { name: /Add to Cart/ }));

        expect(screen.getByText("Please enter a valid quantity greater than 0.")).toBeInTheDocument();
        expect(cartService.addItemToCart).not.toHaveBeenCalled();
    });

    test("shows why adding to the cart failed", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        cartService.addItemToCart.mockRejectedValue(new Error("Only 120 KG available"));
        await renderDetails({ user: buyer });

        await userEvent.click(screen.getByRole("button", { name: /Add to Cart/ }));

        expect(await screen.findByText("Only 120 KG available")).toBeInTheDocument();
        vi.restoreAllMocks();
    });

    test("a negotiable listing lets a buyer make an offer", async () => {
        await renderDetails({ user: buyer });

        await userEvent.click(screen.getByRole("button", { name: /Make an Offer/ }));

        expect(screen.getByRole("dialog", { name: "Make an Offer" })).toBeInTheDocument();
    });

    test("the seller is not offered to make an offer on their own listing", async () => {
        await renderDetails({ user: { id: "s1", role: "FARMER" } });

        expect(screen.queryByRole("button", { name: /Make an Offer/ })).not.toBeInTheDocument();
    });

    test("a fixed-price listing has no offer button", async () => {
        await renderDetails({ user: buyer, listing: { ...LISTING, negotiable: false } });

        expect(screen.queryByRole("button", { name: /Make an Offer/ })).not.toBeInTheDocument();
    });
});

describe("Marketplace details: seller contact", () => {
    test("a guest is sent to sign in to contact the seller", async () => {
        await renderDetails();

        await userEvent.click(screen.getByRole("button", { name: /Contact Seller/ }));

        expect(screen.getByTestId("location")).toHaveTextContent("/login");
    });

    test("a signed-in buyer opens a conversation with the seller", async () => {
        chatService.getOrCreateConversation.mockResolvedValue({ id: "conv-9" });
        await renderDetails({ user: buyer });

        await userEvent.click(screen.getByRole("button", { name: /Contact Seller/ }));

        expect(chatService.getOrCreateConversation).toHaveBeenCalledWith("s1", "l1");
        expect(await screen.findByTestId("location")).toHaveTextContent("/messages/conv-9");
    });

    test("says when the conversation could not be opened", async () => {
        chatService.getOrCreateConversation.mockRejectedValue(new Error("down"));
        await renderDetails({ user: buyer });

        await userEvent.click(screen.getByRole("button", { name: /Contact Seller/ }));

        expect(await screen.findByText("Could not open conversation. Please try again.")).toBeInTheDocument();
    });

    test("propose barter goes to the proposals page", async () => {
        await renderDetails({ user: { id: "f2", role: "FARMER" } });

        await userEvent.click(screen.getByRole("button", { name: /Propose Barter Exchange/ }));

        expect(screen.getByTestId("location")).toHaveTextContent("/farmer/proposals");
    });
});
