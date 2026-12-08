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
vi.mock("@/components/Navbar", () => ({ default: () => <nav aria-label="site" /> }));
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
    { id: "c-veg", name: "Vegetables" },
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
        expect(within(tomato).getByText("GH₵12.50")).toBeInTheDocument();
        expect(within(tomato).getByText("Techiman")).toBeInTheDocument();
        expect(within(tomato).getByText(/MOQ 5\s+KG/)).toBeInTheDocument();
        expect(within(tomato).getByText("Negotiable")).toBeInTheDocument();
        expect(within(tomato).getByRole("img", { name: "Fresh Tomatoes" })).toHaveAttribute(
            "src",
            "https://files.test/tomato.jpg",
        );

        const okra = screen.getByRole("link", { name: /okra/i });
        expect(within(okra).getByText("No image available")).toBeInTheDocument();
        expect(within(okra).getByText("Ghana")).toBeInTheDocument();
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
    });

    test("refuses a price range that runs backwards", async () => {
        const user = await renderMarketplace();
        await user.type(screen.getByRole("spinbutton", { name: "Min (GH₵)" }), "50");
        await user.type(screen.getByRole("spinbutton", { name: "Max (GH₵)" }), "10");
        await user.click(screen.getByRole("button", { name: /apply filters/i }));

        expect(screen.getByText("Minimum price cannot be greater than maximum price")).toBeInTheDocument();
        expect(listingsService.getListings).toHaveBeenCalledTimes(1);
    });

    test("sorts the shown listings by price", async () => {
        const user = await renderMarketplace();
        await user.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), "price-asc");
        expect(cardTitles()).toEqual(["Garden Eggs", "Fresh Tomatoes", "Okra"]);
        await user.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), "price-desc");
        expect(cardTitles()).toEqual(["Okra", "Fresh Tomatoes", "Garden Eggs"]);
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
    });

    test("resets every filter and the address", async () => {
        const user = await renderMarketplace("/marketplace?search=tomato");
        await user.selectOptions(screen.getByRole("combobox", { name: "Region" }), "Volta");
        await user.click(screen.getByRole("button", { name: /apply filters/i }));
        await screen.findByRole("combobox", { name: "Sort by" });

        await user.click(screen.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(lastQuery()).toMatchObject({ search: undefined, location: undefined, page: 1 }),
        );
        expect(screen.getByTestId("location")).toHaveTextContent(/^\/marketplace$/);
        expect(screen.getByRole("combobox", { name: "Region" })).toHaveValue("");
    });

    test("explains when nothing matches", async () => {
        listingsService.getListings.mockResolvedValue(respond({ listings: [] }));
        const user = await renderMarketplace("/marketplace?search=caviar");
        expect(screen.getByText("No products match your filters.")).toBeInTheDocument();
        expect(screen.getByText("0 results")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear filters" }));
        await waitFor(() => expect(lastQuery()).toMatchObject({ search: undefined }));
    });

    test("shows the error when listings can't be loaded", async () => {
        listingsService.getListings.mockRejectedValue(new Error("Network down"));
        await renderMarketplace();
        expect(screen.getByText("Network down")).toBeInTheDocument();
    });

    test("still works when categories can't be loaded", async () => {
        categoriesService.getCategories.mockRejectedValue(new Error("nope"));
        await renderMarketplace();
        expect(cardTitles()).toHaveLength(3);
        expect(within(screen.getByRole("combobox", { name: "Category" })).getAllByRole("option")).toHaveLength(1);
    });
});
