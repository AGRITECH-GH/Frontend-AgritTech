/**
 * Acceptance tests for the public marketplace. Services are faked; the site
 * chrome is stubbed.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { categoriesService, listingsService } from "@/lib";
import Marketplace from "@/pages/Marketplace";

vi.mock("@/lib", () => ({
    listingsService: { getListings: vi.fn() },
    categoriesService: { getCategories: vi.fn() },
}));
vi.mock("@/components/marketplace/navbar/MarketplaceNavbar", () => ({ default: () => <nav aria-label="site" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <footer /> }));

const LISTINGS = [
    {
        id: "l1",
        title: "Fresh Tomatoes",
        pricePerUnit: "12.50",
        unit: "KG",
        minimumOrderQty: "5",
        negotiable: true,
        location: "Techiman",
        createdAt: "2026-01-05T00:00:00Z",
        images: [{ url: "https://files.test/tomato.jpg" }],
    },
    {
        id: "l2",
        title: "Garden Eggs",
        pricePerUnit: "8",
        unit: "CRATE",
        location: "Kumasi",
        createdAt: "2026-01-07T00:00:00Z",
        images: [],
    },
    {
        id: "l3",
        title: "Okra",
        pricePerUnit: "30",
        createdAt: "2026-01-06T00:00:00Z",
    },
];

const CATEGORIES = [
    { id: "c-veg", name: "Vegetables", iconUrl: "https://res.cloudinary.com/demo/veg.svg", children: [{ id: "c-leaf", name: "Leafy greens" }] },
    { id: "c-grain", name: "Grains" },
];

const respond = ({ listings = LISTINGS, total = listings.length, totalPages = 1, page = 1 } = {}) => ({
    listings,
    pagination: { page, limit: 12, total, totalPages },
});

/** Shows the address, and stands in for the navbar's search box. */
const NavigateProbe = () => {
    const navigate = useNavigate();
    const location = useLocation();
    return (
        <>
            <p data-testid="location">{location.pathname + location.search}</p>
            <button type="button" onClick={() => navigate("/marketplace?search=okra")}>
                navbar search for okra
            </button>
        </>
    );
};

const renderMarketplace = async (entry = "/marketplace") => {
    render(
        <MemoryRouter initialEntries={[entry]}>
            <Routes>
                <Route
                    path="/marketplace"
                    element={
                        <>
                            <Marketplace />
                            <NavigateProbe />
                        </>
                    }
                />
                <Route path="/marketplace/:id" element={<NavigateProbe />} />
            </Routes>
        </MemoryRouter>,
    );
    await screen.findByRole("combobox", { name: "Sort by" });
    return userEvent.setup();
};

const lastQuery = () => listingsService.getListings.mock.calls.at(-1)[0];
const cardTitles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const filters = () => screen.getByRole("complementary");

beforeEach(() => {
    vi.clearAllMocks();
    listingsService.getListings.mockResolvedValue(respond());
    categoriesService.getCategories.mockResolvedValue({ categories: CATEGORIES });
});

describe("Marketplace page", () => {
    test("shows listings newest first with price, place and order details", async () => {
        await renderMarketplace();
        expect(screen.getByRole("heading", { level: 1, name: "Fresh Produce and Farm Goods" })).toBeInTheDocument();
        expect(screen.getByText("3 results")).toBeInTheDocument();
        expect(cardTitles()).toEqual(["Garden Eggs", "Okra", "Fresh Tomatoes"]);

        const tomato = screen.getByRole("link", { name: /fresh tomatoes/i });
        expect(tomato).toHaveAttribute("href", "/marketplace/l1");
        expect(within(tomato).getByText("GH₵12.50 / kg")).toBeInTheDocument();
        expect(within(tomato).getByText("Techiman")).toBeInTheDocument();
        expect(within(tomato).getByText("Min. order 5 kg")).toBeInTheDocument();
        expect(within(tomato).getByText("Negotiable")).toBeInTheDocument();
        expect(within(tomato).getByRole("img", { name: "Fresh Tomatoes" })).toHaveAttribute(
            "src",
            "https://files.test/tomato.jpg",
        );

        const okra = screen.getByRole("link", { name: /okra/i });
        expect(within(okra).getByText("No image available")).toBeInTheDocument();
        expect(within(okra).getByText("Ghana")).toBeInTheDocument();
        expect(within(okra).getByText("GH₵30.00")).toBeInTheDocument();
        expect(within(okra).queryByText(/Min\. order/)).not.toBeInTheDocument();
    });

    test("marks listings whose stock has run out", async () => {
        listingsService.getListings.mockResolvedValue(
            respond({ listings: [{ ...LISTINGS[0], quantityAvailable: "0" }, { ...LISTINGS[1], quantityAvailable: "4" }] }),
        );
        await renderMarketplace();
        expect(within(screen.getByRole("link", { name: /fresh tomatoes/i })).getByText("Sold out")).toBeInTheDocument();
        expect(within(screen.getByRole("link", { name: /garden eggs/i })).queryByText("Sold out")).not.toBeInTheDocument();
    });

    test("asks for the first page of twelve active listings", async () => {
        await renderMarketplace();
        expect(lastQuery()).toEqual({
            search: undefined,
            category: undefined,
            location: undefined,
            minPrice: undefined,
            maxPrice: undefined,
            page: 1,
            limit: 12,
        });
    });

    test("lists the categories and regions to filter by", async () => {
        await renderMarketplace();
        const category = within(filters()).getByRole("combobox", { name: "Category" });
        await waitFor(() => expect(within(category).getByRole("option", { name: "Vegetables" })).toBeInTheDocument());
        const region = within(filters()).getByRole("combobox", { name: "Region" });
        expect(within(region).getAllByRole("option")).toHaveLength(17);
    });

    test("offers subcategories under their parent, sorted by name", async () => {
        await renderMarketplace();
        const category = within(filters()).getByRole("combobox", { name: "Category" });
        await waitFor(() =>
            expect(within(category).getAllByRole("option").map((o) => o.textContent)).toEqual([
                "All categories", "Grains", "Vegetables", "Vegetables › Leafy greens",
            ]),
        );
    });

    test("browses by category from the chip row, icons included", async () => {
        const user = await renderMarketplace("/marketplace?region=Volta&page=2");
        const chips = await screen.findByRole("navigation", { name: "Browse by category" });
        expect(within(chips).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
        expect(chips.querySelector('img[src="https://res.cloudinary.com/demo/veg.svg"]')).toBeInTheDocument();
        expect(within(chips).queryByRole("button", { name: "Leafy greens" })).not.toBeInTheDocument();

        await user.click(within(chips).getByRole("button", { name: "Vegetables" }));
        await waitFor(() => expect(lastQuery()).toMatchObject({ category: "c-veg", location: "Volta", page: 1 }));
        expect(within(chips).getByRole("button", { name: "Vegetables" })).toHaveAttribute("aria-pressed", "true");
        expect(within(filters()).getByRole("combobox", { name: "Category" })).toHaveValue("c-veg");

        await user.click(within(chips).getByRole("button", { name: "Vegetables" }));
        await waitFor(() => expect(lastQuery().category).toBeUndefined());
    });

    test("applies category, region and price filters together", async () => {
        const user = await renderMarketplace();
        await waitFor(() => expect(screen.getByRole("option", { name: "Grains" })).toBeInTheDocument());
        await user.selectOptions(screen.getByRole("combobox", { name: "Category" }), "c-grain");
        await user.selectOptions(screen.getByRole("combobox", { name: "Region" }), "Ashanti");
        await user.type(screen.getByRole("spinbutton", { name: "Min (GH₵)" }), "5");
        await user.type(screen.getByRole("spinbutton", { name: "Max (GH₵)" }), "20");
        expect(listingsService.getListings).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: /apply filters/i }));
        await waitFor(() =>
            expect(lastQuery()).toMatchObject({
                category: "c-grain",
                location: "Ashanti",
                minPrice: "5",
                maxPrice: "20",
                page: 1,
            }),
        );
        expect(screen.getByTestId("location")).toHaveTextContent(
            "/marketplace?category=c-grain&region=Ashanti&minPrice=5&maxPrice=20",
        );
        expect(screen.getByRole("button", { name: /filters \(4\)/i })).toBeInTheDocument();
    });

    test("restores filters, page and sort from a shared address", async () => {
        listingsService.getListings.mockResolvedValue(respond({ total: 30, totalPages: 3, page: 2 }));
        await renderMarketplace("/marketplace?region=Volta&minPrice=5&page=2&sort=price-desc");
        expect(lastQuery()).toMatchObject({ location: "Volta", minPrice: "5", page: 2 });
        expect(screen.getByRole("combobox", { name: "Region" })).toHaveValue("Volta");
        expect(screen.getByRole("spinbutton", { name: "Min (GH₵)" })).toHaveValue(5);
        expect(screen.getByRole("combobox", { name: "Sort by" })).toHaveValue("price-desc");
        expect(cardTitles()).toEqual(["Okra", "Fresh Tomatoes", "Garden Eggs"]);
    });

    test("ignores address values that make no sense", async () => {
        await renderMarketplace("/marketplace?minPrice=-4&page=zero&sort=cheapest");
        expect(lastQuery()).toMatchObject({ page: 1 });
        expect(lastQuery().minPrice).toBeUndefined();
        expect(screen.getByRole("combobox", { name: "Sort by" })).toHaveValue("newest");
    });

    test("keeps the filters on screen while new results load", async () => {
        const user = await renderMarketplace();
        let finish;
        listingsService.getListings.mockReturnValue(new Promise((resolve) => (finish = resolve)));
        await user.selectOptions(screen.getByRole("combobox", { name: "Region" }), "Oti");
        await user.click(screen.getByRole("button", { name: /apply filters/i }));

        expect(screen.getByRole("combobox", { name: "Region" })).toHaveValue("Oti");
        expect(screen.getByText("3 results").closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
        finish(respond());
        await waitFor(() =>
            expect(screen.getByText("3 results").closest("[aria-busy]")).toHaveAttribute("aria-busy", "false"),
        );
    });

    test("refuses a price range that runs backwards", async () => {
        const user = await renderMarketplace();
        await user.type(screen.getByRole("spinbutton", { name: "Min (GH₵)" }), "50");
        await user.type(screen.getByRole("spinbutton", { name: "Max (GH₵)" }), "10");
        await user.click(screen.getByRole("button", { name: /apply filters/i }));

        expect(screen.getByRole("alert")).toHaveTextContent("Minimum price cannot be greater than maximum price");
        expect(screen.getByRole("spinbutton", { name: "Min (GH₵)" })).toHaveAttribute("aria-invalid", "true");
        expect(listingsService.getListings).toHaveBeenCalledTimes(1);

        await user.clear(screen.getByRole("spinbutton", { name: "Max (GH₵)" }));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("sorts the shown listings by price and keeps the order in the address", async () => {
        const user = await renderMarketplace();
        await user.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), "price-asc");
        expect(cardTitles()).toEqual(["Garden Eggs", "Fresh Tomatoes", "Okra"]);
        expect(screen.getByTestId("location")).toHaveTextContent("/marketplace?sort=price-asc");
        await user.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), "price-desc");
        expect(cardTitles()).toEqual(["Okra", "Fresh Tomatoes", "Garden Eggs"]);
        expect(screen.getByRole("option", { name: "Price: High to Low" })).toBeInTheDocument();
    });

    test("says a price sort covers only this page when there are more", async () => {
        listingsService.getListings.mockResolvedValue(respond({ total: 30, totalPages: 3 }));
        await renderMarketplace();
        expect(screen.getByRole("option", { name: "Price: Low to High (this page)" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Newest" })).toBeInTheDocument();
    });

    test("reads the search and category from the address", async () => {
        await renderMarketplace("/marketplace?search=tomato&category=c-veg");
        expect(lastQuery()).toMatchObject({ search: "tomato", category: "c-veg" });
        await waitFor(() =>
            expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("c-veg"),
        );
    });

    test("follows a new search from the navbar", async () => {
        const user = await renderMarketplace();
        await user.click(screen.getByRole("button", { name: "navbar search for okra" }));
        await waitFor(() => expect(lastQuery()).toMatchObject({ search: "okra", page: 1 }));
    });

    test("pages through results", async () => {
        listingsService.getListings.mockResolvedValue(respond({ total: 30, totalPages: 3 }));
        const user = await renderMarketplace();
        expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

        listingsService.getListings.mockResolvedValue(respond({ total: 30, totalPages: 3, page: 2 }));
        await user.click(screen.getByRole("button", { name: "Next" }));
        expect(await screen.findByText("Page 2 of 3")).toBeInTheDocument();
        expect(lastQuery()).toMatchObject({ page: 2 });
        expect(screen.getByTestId("location")).toHaveTextContent("/marketplace?page=2");
        expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });

    test("shows the active search and can clear just that", async () => {
        const user = await renderMarketplace("/marketplace?search=tomato&region=Volta");
        expect(screen.getByText(/Results for/)).toHaveTextContent("Results for “tomato”");
        await user.click(screen.getByRole("button", { name: "Clear search for tomato" }));
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace\?region=Volta$/));
        expect(lastQuery().search).toBeUndefined();
        expect(lastQuery()).toMatchObject({ location: "Volta" });
    });

    test("drops a category the address no longer has", async () => {
        const user = await renderMarketplace("/marketplace?category=c-veg");
        await user.click(screen.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(lastQuery().category).toBeUndefined());
        expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("");
    });

    test("folds the filters behind a button on small screens", async () => {
        const user = await renderMarketplace();
        const toggle = screen.getByRole("button", { name: /^filters$/i });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
    });

    test("resets every filter and the address", async () => {
        const user = await renderMarketplace("/marketplace?search=tomato");
        await user.selectOptions(screen.getByRole("combobox", { name: "Region" }), "Volta");
        await user.click(screen.getByRole("button", { name: /apply filters/i }));
        await screen.findByRole("combobox", { name: "Sort by" });

        await user.click(screen.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(lastQuery()).toEqual({ page: 1, limit: 12 }));
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace$/);
        expect(screen.getByRole("combobox", { name: "Region" })).toHaveValue("");
    });

    test("explains when nothing matches", async () => {
        listingsService.getListings.mockResolvedValue(respond({ listings: [] }));
        const user = await renderMarketplace("/marketplace?search=caviar");
        expect(screen.getByText("No products match your filters.")).toBeInTheDocument();
        expect(screen.getByText("0 results")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear filters" }));
        await waitFor(() => expect(lastQuery().search).toBeUndefined());
    });

    test("says when nothing is listed at all, without offering to clear filters", async () => {
        listingsService.getListings.mockResolvedValue(respond({ listings: [] }));
        await renderMarketplace();
        expect(screen.getByText("No products are listed right now.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
    });

    test("explains a failed load and can try again", async () => {
        listingsService.getListings.mockRejectedValue(new Error("Internal server error"));
        const user = await renderMarketplace();
        expect(screen.getByRole("alert")).toHaveTextContent(
            "We couldn't load listings. Check your connection and try again.",
        );
        expect(screen.queryByText("Internal server error")).not.toBeInTheDocument();
        expect(screen.queryByText("No products match your filters.")).not.toBeInTheDocument();
        expect(screen.queryByText("0 results")).not.toBeInTheDocument();

        listingsService.getListings.mockResolvedValue(respond());
        await user.click(screen.getByRole("button", { name: /try again/i }));
        await waitFor(() => expect(cardTitles()).toHaveLength(3));
    });

    test("still works when categories can't be loaded", async () => {
        categoriesService.getCategories.mockRejectedValue(new Error("nope"));
        await renderMarketplace();
        expect(cardTitles()).toHaveLength(3);
        expect(within(screen.getByRole("combobox", { name: "Category" })).getAllByRole("option")).toHaveLength(1);
        expect(screen.queryByRole("navigation", { name: "Browse by category" })).not.toBeInTheDocument();
    });
});
