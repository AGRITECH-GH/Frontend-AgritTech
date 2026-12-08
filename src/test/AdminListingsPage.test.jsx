/**
 * Acceptance tests for the admin listings page. The listings service is
 * faked; the admin layout is stubbed to its children.
 */
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { listingsService } from "@/lib";
import AdminListings from "@/pages/AdminListings";

vi.mock("@/lib", async () => ({
    ...(await vi.importActual("@/lib/listingImages")),
    listingsService: { getListings: vi.fn() },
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

const renderPage = () => {
    render(
        <MemoryRouter>
            <AdminListings />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const lastQuery = () => listingsService.getListings.mock.lastCall[0];

const rowFor = async (title) => (await screen.findByText(title)).closest("tr");

beforeEach(() => {
    vi.clearAllMocks();
    listingsService.getListings.mockResolvedValue(listingsResponse([listing("a")]));
});

describe("Admin listings page", () => {
    test("shows the heading and asks for the first page of 20", async () => {
        renderPage();
        expect(screen.getByRole("heading", { level: 1, name: "All Listings" })).toBeInTheDocument();
        await screen.findByText("Listing a");
        expect(listingsService.getListings).toHaveBeenCalledWith(expect.objectContaining({ page: 1, limit: 20 }));
    });

    test("shows each listing's details in a row", async () => {
        renderPage();
        const row = await rowFor("Listing a");
        const cells = within(row);
        expect(cells.getByRole("img", { name: "Listing a" })).toHaveAttribute("src", "https://img.test/a.jpg");
        expect(cells.getByText("Vegetables")).toBeInTheDocument();
        expect(cells.getByText("SELL")).toBeInTheDocument();
        expect(cells.getByText("Kumasi")).toBeInTheDocument();
        expect(cells.getByText("₵12.50 / KG")).toBeInTheDocument();
        expect(cells.getByText("40 KG")).toBeInTheDocument();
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

    test("shows a placeholder when a listing has no picture", async () => {
        listingsService.getListings.mockResolvedValue(listingsResponse([listing("b", { images: [] })]));
        renderPage();
        const row = await rowFor("Listing b");
        expect(within(row).queryByRole("img")).not.toBeInTheDocument();
        expect(within(row).getByText("📦")).toBeInTheDocument();
    });

    test("sends the filters to the server", async () => {
        const user = renderPage();
        await screen.findByText("Listing a");
        // Each change reloads the list, so wait for the field to come back.
        const enter = async (placeholder, value) =>
            fireEvent.change(await screen.findByPlaceholderText(placeholder), { target: { value } });
        await enter("Search by title", "maize");
        await enter("Location", "Tamale");
        await enter("Min price", "5");
        await enter("Max price", "50");
        await user.selectOptions(await screen.findByDisplayValue("All Listing Types"), "BARTER");
        await waitFor(() =>
            expect(lastQuery()).toEqual(
                expect.objectContaining({
                    search: "maize",
                    location: "Tamale",
                    minPrice: 5,
                    maxPrice: 50,
                    listingType: "BARTER",
                    page: 1,
                }),
            ),
        );
    });

    test("clears the filters", async () => {
        const user = renderPage();
        await screen.findByText("Listing a");
        fireEvent.change(screen.getByPlaceholderText("Search by title"), { target: { value: "maize" } });
        await user.click(await screen.findByRole("button", { name: "Clear" }));
        expect(screen.getByPlaceholderText("Search by title")).toHaveValue("");
        await waitFor(() => expect(lastQuery().search).toBeUndefined());
    });

    test("changes how many listings a page holds", async () => {
        const user = renderPage();
        await screen.findByText("Listing a");
        await user.selectOptions(screen.getByDisplayValue("20 per page"), "50");
        await waitFor(() => expect(lastQuery()).toEqual(expect.objectContaining({ limit: 50, page: 1 })));
    });

    test("moves between pages", async () => {
        listingsService.getListings.mockImplementation(async ({ page }) =>
            listingsResponse([listing(`p${page}`)], { total: 45, page, totalPages: 3 }),
        );
        const user = renderPage();
        await screen.findByText("Listing p1");
        expect(screen.getByText(/Showing page 1 of 3\. Total\s+listings: 45\./)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: /next/i }));
        await screen.findByText("Listing p2");
        expect(lastQuery().page).toBe(2);

        await user.click(screen.getByRole("button", { name: /previous/i }));
        await screen.findByText("Listing p1");
    });

    test("stops at the last page", async () => {
        listingsService.getListings.mockResolvedValue(
            listingsResponse([listing("z")], { total: 21, page: 2, totalPages: 2 }),
        );
        renderPage();
        await screen.findByText("Listing z");
        expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
    });

    test("says when nothing matches", async () => {
        listingsService.getListings.mockResolvedValue(listingsResponse([]));
        renderPage();
        expect(await screen.findByText("No listings found.")).toBeInTheDocument();
    });

    test("says when the listings can't be loaded", async () => {
        listingsService.getListings.mockRejectedValue(new Error("Server unavailable"));
        renderPage();
        expect(await screen.findByText("Server unavailable")).toBeInTheDocument();
    });
});
