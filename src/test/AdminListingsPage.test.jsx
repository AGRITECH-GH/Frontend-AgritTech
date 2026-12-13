/**
 * Acceptance tests for the admin listings page. The listings service is
 * faked; the admin layout is stubbed to its children.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { categoriesService, listingsService } from "@/lib";
import AdminListings from "@/pages/AdminListings";

vi.mock("@/lib", async () => ({
    ...(await vi.importActual("@/lib/listingImages")),
    listingsService: { getListings: vi.fn() },
    categoriesService: { getCategories: vi.fn() },
}));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const listing = (id, overrides = {}) => ({
    id,
    title: `Listing ${id}`,
    listingType: "SELL",
    location: "Kumasi",
    pricePerUnit: "12.5",
    quantityAvailable: 40,
    unit: "KG",
    category: { id: "veg", name: "Vegetables" },
    seller: { id: `seller-${id}`, fullName: "Ama Mensah", email: "ama@example.test" },
    images: [{ imageUrl: `https://img.test/${id}.jpg`, isPrimary: true }],
    ...overrides,
});

const listingsResponse = (listings, pagination = {}) => ({
    listings,
    pagination: { total: listings.length, page: 1, limit: 20, totalPages: 1, ...pagination },
});

const renderPage = (url = "/admin/listings") => {
    render(
        <MemoryRouter initialEntries={[url]}>
            <AdminListings />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const lastQuery = () => listingsService.getListings.mock.lastCall[0];

const rowFor = async (title) => {
    await screen.findByRole("table");
    return within(table()).getByText(title).closest("tr");
};

const CATEGORIES = [
    { id: "veg", name: "Vegetables", children: [{ id: "leafy", name: "Leafy greens" }] },
    { id: "grain", name: "Grains", children: [] },
];

// The table and the narrow-screen cards both render in jsdom; the table is checked.
const table = () => screen.getByRole("table");

beforeEach(() => {
    vi.clearAllMocks();
    listingsService.getListings.mockResolvedValue(listingsResponse([listing("a")]));
    categoriesService.getCategories.mockResolvedValue({ categories: CATEGORIES });
});

describe("Admin listings page", () => {
    test("says it shows the active listings and asks for the first page of 20", async () => {
        renderPage();
        expect(screen.getByRole("heading", { level: 1, name: "Active Listings" })).toBeInTheDocument();
        expect(screen.getByText("Listings buyers can see on the marketplace right now.")).toBeInTheDocument();
        await rowFor("Listing a");
        expect(screen.getByText("1 active listing")).toBeInTheDocument();
        expect(listingsService.getListings).toHaveBeenCalledWith(expect.objectContaining({ page: 1, limit: 20 }));
    });

    test("starts filtered to the place a link names, e.g. from the overview's region card", async () => {
        renderPage("/admin/listings?location=Kumasi");
        await rowFor("Listing a");
        expect(screen.getByLabelText("Location")).toHaveValue("Kumasi");
        expect(listingsService.getListings).toHaveBeenCalledTimes(1);
        expect(lastQuery()).toEqual(expect.objectContaining({ location: "Kumasi", page: 1 }));
    });

    test("shows each listing's details in a row, in plain words", async () => {
        renderPage();
        const row = await rowFor("Listing a");
        const cells = within(row);
        expect(row.querySelector("img")).toHaveAttribute("src", "https://img.test/a.jpg");
        expect(cells.getByText("Vegetables")).toBeInTheDocument();
        expect(cells.getByText("For sale")).toBeInTheDocument();
        expect(cells.getByText("Kumasi")).toBeInTheDocument();
        expect(cells.getByText("GH₵12.50 / kg")).toBeInTheDocument();
        expect(cells.getByText("40 kg")).toBeInTheDocument();
    });

    test("links the listing to its marketplace page", async () => {
        renderPage();
        const row = await rowFor("Listing a");
        expect(within(row).getByRole("link", { name: "Listing a" })).toHaveAttribute("href", "/marketplace/a");
    });

    test("links the seller to the users page", async () => {
        renderPage();
        const row = await rowFor("Listing a");
        expect(within(row).getByRole("link", { name: "Ama Mensah" })).toHaveAttribute(
            "href",
            "/admin/users?q=Ama%20Mensah&sellerId=seller-a",
        );
        expect(within(row).getByText("ama@example.test")).toBeInTheDocument();
    });

    test("leaves out the seller's email when the server doesn't send it", async () => {
        listingsService.getListings.mockResolvedValue(
            listingsResponse([listing("c", { seller: { id: "s-c", fullName: "Kofi Boateng" } })]),
        );
        renderPage();
        const row = await rowFor("Listing c");
        expect(within(row).queryByText(/@/)).not.toBeInTheDocument();
    });

    test("shows a placeholder when a listing has no picture", async () => {
        listingsService.getListings.mockResolvedValue(listingsResponse([listing("b", { images: [] })]));
        renderPage();
        const row = await rowFor("Listing b");
        expect(row.querySelector("img")).toBeNull();
        expect(within(row).getByText("📦")).toBeInTheDocument();
    });

    test("shows the same listings as cards for narrow screens", async () => {
        renderPage();
        await rowFor("Listing a");
        const cards = screen.getByRole("list");
        expect(within(cards).getByRole("link", { name: "Listing a" })).toBeInTheDocument();
        expect(within(cards).getByText("GH₵12.50 / kg")).toBeInTheDocument();
    });

    test("labels every filter", async () => {
        renderPage();
        for (const label of ["Search", "Category", "Type", "Location", "Min price (GH₵)", "Max price (GH₵)", "Per page"]) {
            expect(screen.getByLabelText(label)).toBeInTheDocument();
        }
    });

    test("keeps the filters on screen and typeable while the list reloads", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        await user.type(screen.getByLabelText("Search"), "maize");
        await user.type(screen.getByLabelText("Location"), "Tamale");
        expect(screen.getByLabelText("Search")).toHaveValue("maize");
        expect(screen.getByLabelText("Location")).toHaveValue("Tamale");
        await waitFor(() => expect(lastQuery()).toEqual(expect.objectContaining({ search: "maize", location: "Tamale" })));
    });

    test("waits for a pause in typing before asking the server", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        const before = listingsService.getListings.mock.calls.length;
        await user.type(screen.getByLabelText("Search"), "maize");
        await waitFor(() => expect(lastQuery().search).toBe("maize"));
        const searches = listingsService.getListings.mock.calls.slice(before).map(([query]) => query.search);
        expect(searches).not.toContain("m");
        expect(searches).not.toContain("ma");
    });

    test("sends the filters to the server", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        await screen.findByRole("option", { name: "Vegetables › Leafy greens" });
        await user.selectOptions(screen.getByLabelText("Category"), "Vegetables › Leafy greens");
        await user.selectOptions(screen.getByLabelText("Type"), "Barter only");
        await user.type(screen.getByLabelText("Min price (GH₵)"), "5");
        await user.type(screen.getByLabelText("Max price (GH₵)"), "50");
        await waitFor(() =>
            expect(lastQuery()).toEqual(
                expect.objectContaining({ category: "leafy", listingType: "BARTER", minPrice: 5, maxPrice: 50, page: 1 }),
            ),
        );
    });

    test("explains a price range that doesn't make sense and leaves it out", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        await user.type(screen.getByLabelText("Min price (GH₵)"), "50");
        await user.type(screen.getByLabelText("Max price (GH₵)"), "5");
        expect(screen.getByText(/Minimum price cannot be greater than maximum price/)).toBeInTheDocument();
        expect(screen.getByLabelText("Max price (GH₵)")).toHaveAttribute("aria-invalid", "true");
        await new Promise((resolve) => setTimeout(resolve, 400));
        expect(lastQuery().minPrice).toBeUndefined();
        expect(lastQuery().maxPrice).toBeUndefined();
    });

    test("clears the filters", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        expect(screen.getByRole("button", { name: "Clear filters" })).toBeDisabled();
        await user.type(screen.getByLabelText("Search"), "maize");
        await waitFor(() => expect(lastQuery().search).toBe("maize"));
        await user.click(screen.getByRole("button", { name: "Clear filters" }));
        expect(screen.getByLabelText("Search")).toHaveValue("");
        await waitFor(() => expect(lastQuery().search).toBeUndefined());
    });

    test("has no Apply button: filters apply as they change", async () => {
        renderPage();
        await rowFor("Listing a");
        expect(screen.queryByRole("button", { name: /apply/i })).not.toBeInTheDocument();
    });

    test("changes how many listings a page holds", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        await user.selectOptions(screen.getByLabelText("Per page"), "50 per page");
        await waitFor(() => expect(lastQuery()).toEqual(expect.objectContaining({ limit: 50, page: 1 })));
    });

    test("moves between pages", async () => {
        listingsService.getListings.mockImplementation(async ({ page }) =>
            listingsResponse([listing(`p${page}`)], { total: 45, page, totalPages: 3 }),
        );
        const user = renderPage();
        await rowFor("Listing p1");
        expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
        expect(screen.getByText("45 active listings")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "Next" }));
        await rowFor("Listing p2");
        expect(lastQuery().page).toBe(2);

        await user.click(screen.getByRole("button", { name: "Previous" }));
        await rowFor("Listing p1");
    });

    test("goes back to the first page when a filter changes", async () => {
        listingsService.getListings.mockImplementation(async ({ page }) =>
            listingsResponse([listing(`p${page}`)], { total: 45, page, totalPages: 3 }),
        );
        const user = renderPage();
        await rowFor("Listing p1");
        await user.click(screen.getByRole("button", { name: "Next" }));
        await rowFor("Listing p2");
        await user.selectOptions(screen.getByLabelText("Type"), "For sale");
        await waitFor(() => expect(lastQuery()).toEqual(expect.objectContaining({ listingType: "SELL", page: 1 })));
    });

    test("stops at the last page", async () => {
        listingsService.getListings.mockResolvedValue(
            listingsResponse([listing("z")], { total: 21, page: 2, totalPages: 2 }),
        );
        renderPage();
        await rowFor("Listing z");
        expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    });

    test("says when there are no active listings", async () => {
        listingsService.getListings.mockResolvedValue(listingsResponse([]));
        renderPage();
        expect(await screen.findByText("There are no active listings right now.")).toBeInTheDocument();
    });

    test("offers to clear the filters when nothing matches them", async () => {
        const user = renderPage();
        await rowFor("Listing a");
        listingsService.getListings.mockResolvedValue(listingsResponse([]));
        await user.selectOptions(screen.getByLabelText("Type"), "Barter only");
        expect(await screen.findByText("No active listings match these filters.")).toBeInTheDocument();
        listingsService.getListings.mockResolvedValue(listingsResponse([listing("a")]));
        await user.click(screen.getAllByRole("button", { name: "Clear filters" }).at(-1));
        await rowFor("Listing a");
        expect(screen.getByLabelText("Type")).toHaveValue("");
    });

    test("says when the listings can't be loaded, without the server's wording, and can try again", async () => {
        listingsService.getListings.mockRejectedValueOnce(Object.assign(new Error("Internal server error"), { status: 500 }));
        const user = renderPage();
        expect(await screen.findByText("We couldn't load the listings. Please try again.")).toBeInTheDocument();
        expect(screen.queryByText("Internal server error")).not.toBeInTheDocument();
        expect(screen.queryByRole("table")).not.toBeInTheDocument();
        expect(screen.queryByText(/active listings? /)).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Try again" }));
        await rowFor("Listing a");
    });

    test("says when FarmBridge can't be reached", async () => {
        listingsService.getListings.mockRejectedValue(new TypeError("Failed to fetch"));
        renderPage();
        expect(await screen.findByText("We couldn't reach FarmBridge. Check your connection and try again.")).toBeInTheDocument();
    });
});
