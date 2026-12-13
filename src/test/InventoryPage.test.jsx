/**
 * Acceptance tests for the Inventory page with the real useInventory hook.
 * listingsService, auth and toasts are faked; the navbar is stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import Inventory from "@/pages/Inventory";

const toast = { error: vi.fn(), success: vi.fn() };

vi.mock("@/lib", () => ({
    listingsService: {
        getListings: vi.fn(),
        getListingById: vi.fn(),
        updateListing: vi.fn(),
        deleteListing: vi.fn(),
        uploadListingImages: vi.fn(),
        publishDraft: vi.fn(),
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/useToast", () => ({ useToast: () => toast }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => null }));

const FARMER_ID = "farmer-1";

const listing = (id, overrides = {}) => ({
    id,
    title: `Product ${id}`,
    category: { name: "Grains" },
    quantity: 100,
    quantityAvailable: 80,
    pricePerUnit: 10,
    unit: "KG",
    status: "ACTIVE",
    owner: { id: FARMER_ID },
    ...overrides,
});

const MAIZE = listing("maize-0001", { title: "Maize", quantityAvailable: 80, pricePerUnit: 12.5 });
const RICE = listing("rice-00001", { title: "Rice", quantityAvailable: 10 });
const YAM = listing("yam-000001", { title: "Yam", quantityAvailable: 0 });
const BEANS = listing("beans-0001", { title: "Beans", status: "PAUSED" });

const renderInventory = async (listings = [MAIZE, RICE, YAM, BEANS]) => {
    listingsService.getListings.mockResolvedValue({ listings });
    render(
        <MemoryRouter>
            <Inventory />
        </MemoryRouter>,
    );
    await screen.findByText("Product Inventory");
};

const rowFor = (name) => screen.getByText(name).closest("tr");
const tab = (label) => screen.getByRole("button", { name: new RegExp(`^${label}`) });

beforeEach(() => {
    useAuth.mockReturnValue({ user: { id: FARMER_ID, name: "Ama" } });
    listingsService.updateListing.mockResolvedValue({});
    listingsService.deleteListing.mockResolvedValue({});
    listingsService.publishDraft.mockResolvedValue({});
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("Inventory page", () => {
    test("lists the farmer's products with price, stock and status", async () => {
        await renderInventory();

        const maize = rowFor("Maize");
        expect(maize).toHaveTextContent("₵12.50 / KG");
        expect(maize).toHaveTextContent("80% full");
        expect(maize).toHaveTextContent("Active");
        expect(rowFor("Rice")).toHaveTextContent("Low Stock");
        expect(rowFor("Yam")).toHaveTextContent("Out of Stock");
        expect(rowFor("Beans")).toHaveTextContent("Draft");
    });

    test("hides listings owned by someone else", async () => {
        await renderInventory([MAIZE, listing("other-0001", { title: "Not mine", owner: { id: "someone-else" } })]);

        expect(screen.queryByText("Not mine")).not.toBeInTheDocument();
    });

    test("tabs show counts and filter the table", async () => {
        await renderInventory();

        expect(tab("Low Stock")).toHaveTextContent("1");
        await userEvent.click(tab("Low Stock"));

        expect(screen.getByText("Rice")).toBeInTheDocument();
        expect(screen.queryByText("Maize")).not.toBeInTheDocument();
    });

    test("shows a message when no products match", async () => {
        await renderInventory([MAIZE]);

        await userEvent.click(tab("Drafts"));

        expect(screen.getByText("No products found")).toBeInTheDocument();
    });

    test("paginates ten products per page", async () => {
        const many = Array.from({ length: 12 }, (_, i) => listing(`item-${String(i).padStart(5, "0")}`));
        await renderInventory(many);

        expect(screen.getByText("Showing 1 to 10 of 12 products")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "2" }));

        expect(screen.getByText("Showing 11 to 12 of 12 products")).toBeInTheDocument();
    });

    test("summary shows the total stock value", async () => {
        await renderInventory([MAIZE, RICE]);

        // Maize 80 × 12.50 + Rice 10 × 10
        expect(screen.getByText("₵1100.00")).toBeInTheDocument();
    });

    test("deleting asks for confirmation, then removes the product", async () => {
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Delete product"));
        await userEvent.click(within(rowFor("Maize")).getByText("Confirm"));

        expect(listingsService.deleteListing).toHaveBeenCalledWith("maize-0001");
        await waitFor(() => expect(screen.queryByText("Maize")).not.toBeInTheDocument());
    });

    test("cancelling a delete keeps the product", async () => {
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Delete product"));
        await userEvent.click(within(rowFor("Maize")).getByText("Cancel"));

        expect(listingsService.deleteListing).not.toHaveBeenCalled();
        expect(screen.getByText("Maize")).toBeInTheDocument();
    });

    test("editing loads the latest listing and saves changes", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: { ...MAIZE, title: "Maize (latest)" } });
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Edit product"));
        const nameInput = await screen.findByDisplayValue("Maize (latest)");
        await userEvent.clear(nameInput);
        await userEvent.type(nameInput, "White Maize");
        await userEvent.click(screen.getByRole("button", { name: /save/i }));

        await waitFor(() => expect(screen.getByText("White Maize")).toBeInTheDocument());
        expect(listingsService.updateListing).toHaveBeenCalledWith(
            "maize-0001",
            expect.objectContaining({ title: "White Maize", status: "ACTIVE" }),
        );
    });

    test("publishing a draft sends it for review", async () => {
        await renderInventory();

        await userEvent.click(within(rowFor("Beans")).getByText("Publish"));

        expect(listingsService.publishDraft).toHaveBeenCalledWith("beans-0001");
        await waitFor(() => expect(rowFor("Beans")).toHaveTextContent("In Review"));
    });

    test("a failed save keeps the editor open and shows the error", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: MAIZE });
        listingsService.updateListing.mockRejectedValue(new Error("Price too high"));
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Edit product"));
        await screen.findByDisplayValue("Maize");
        await userEvent.click(screen.getByRole("button", { name: /save/i }));

        expect(await screen.findByText("Price too high")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Maize")).toBeInTheDocument();
    });

    test("a failed delete keeps the product and tells the farmer", async () => {
        listingsService.deleteListing.mockRejectedValue(new Error("Server error"));
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Delete product"));
        await userEvent.click(within(rowFor("Maize")).getByText("Confirm"));

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Failed to delete product. Please try again."));
        expect(screen.getByText("Maize")).toBeInTheDocument();
    });

    test("a failed publish keeps the draft and tells the farmer", async () => {
        listingsService.publishDraft.mockRejectedValue(new Error("Missing images"));
        await renderInventory();

        await userEvent.click(within(rowFor("Beans")).getByText("Publish"));

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Missing images"));
        expect(rowFor("Beans")).toHaveTextContent("Draft");
    });

    const editStock = async (productName, stock) => {
        await userEvent.click(within(rowFor(productName)).getByLabelText("Edit product"));
        const stockInput = await screen.findByLabelText("In stock");
        await userEvent.clear(stockInput);
        await userEvent.type(stockInput, String(stock));
        await userEvent.click(screen.getByRole("button", { name: /save/i }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    };

    test("setting stock to zero isn't saved, since the server would ignore it", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: MAIZE });
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Edit product"));
        const stockInput = await screen.findByLabelText("In stock");
        await userEvent.clear(stockInput);
        await userEvent.type(stockInput, "0");
        await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

        expect(stockInput).toHaveAccessibleDescription(expect.stringContaining("Switch off Published"));
        expect(listingsService.updateListing).not.toHaveBeenCalled();
        expect(rowFor("Maize")).toHaveTextContent("80% full");
    });

    test("a listing with no minimum order saves without one", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: { ...MAIZE, minimumOrderQty: null } });
        await renderInventory();

        await editStock("Maize", 50);

        expect(listingsService.updateListing.mock.calls[0][1]).not.toHaveProperty("minimumOrderQty");
        expect(listingsService.updateListing.mock.calls[0][1]).not.toHaveProperty("category");
    });

    test("if the photos fail after saving, the editor stays open and says so", async () => {
        listingsService.getListingById.mockResolvedValue({
            listing: { ...MAIZE, images: [{ imageUrl: "https://img.test/maize.jpg", isPrimary: true }] },
        });
        listingsService.uploadListingImages.mockRejectedValue(new Error("API request failed"));
        await renderInventory();

        await userEvent.click(within(rowFor("Maize")).getByLabelText("Edit product"));
        const editor = await screen.findByRole("dialog", { name: "Edit product" });
        expect(within(editor).getByRole("img", { name: "Current photo 1" })).toHaveAttribute("src", "https://img.test/maize.jpg");
        await userEvent.upload(editor.querySelector('input[type="file"]'), new File(["x"], "new.png", { type: "image/png" }));
        await userEvent.click(within(editor).getByRole("button", { name: "Save changes" }));

        expect(await within(editor).findByRole("alert")).toHaveTextContent(
            "Your changes were saved, but the photos didn't upload. Check your connection and try again.",
        );
        expect(listingsService.updateListing).toHaveBeenCalled();
        expect(screen.getByRole("dialog", { name: "Edit product" })).toBeInTheDocument();
    });

    test("lowering stock below a fifth shows the product as low stock", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: MAIZE });
        await renderInventory();

        await editStock("Maize", 5);

        expect(rowFor("Maize")).toHaveTextContent("Low Stock");
        expect(rowFor("Maize")).toHaveTextContent("5% full");
    });

    test("stock is shown in the product's own unit", async () => {
        await renderInventory([MAIZE, listing("eggs-00001", { title: "Eggs", unit: "CRATE", quantityAvailable: 40 })]);

        expect(rowFor("Maize")).toHaveTextContent("80 kg");
        expect(rowFor("Eggs")).toHaveTextContent("40 crate");
    });

    const searchFor = (text) => userEvent.type(screen.getByLabelText("Search inventory"), text);

    test("search filters the table by product name", async () => {
        await renderInventory();

        await searchFor("mai");

        expect(screen.getByText("Maize")).toBeInTheDocument();
        expect(screen.queryByText("Rice")).not.toBeInTheDocument();
    });

    test("search also matches SKU and category", async () => {
        await renderInventory([MAIZE, listing("eggs-00001", { title: "Eggs", category: { name: "Poultry" } })]);

        await searchFor("poultry");
        expect(screen.getByText("Eggs")).toBeInTheDocument();
        expect(screen.queryByText("Maize")).not.toBeInTheDocument();

        await userEvent.clear(screen.getByLabelText("Search inventory"));
        await searchFor("maize-00");
        expect(screen.getByText("Maize")).toBeInTheDocument();
        expect(screen.queryByText("Eggs")).not.toBeInTheDocument();
    });

    test("search goes back to the first page", async () => {
        const many = Array.from({ length: 12 }, (_, i) => listing(`item-${String(i).padStart(5, "0")}`, { title: `Item ${i}` }));
        await renderInventory(many);
        await userEvent.click(screen.getByRole("button", { name: "2" }));

        await searchFor("Item 1");

        expect(screen.getByText("Item 1")).toBeInTheDocument();
        expect(screen.getByText("Item 10")).toBeInTheDocument();
    });

    test("search with no matches says so", async () => {
        await renderInventory();

        await searchFor("cocoa");

        expect(screen.getByText('No products match "cocoa"')).toBeInTheDocument();
    });

    const openEditor = async (productName) => {
        await userEvent.click(within(rowFor(productName)).getByLabelText("Edit product"));
        return screen.findByRole("dialog", { name: "Edit product" });
    };

    test("the editor's fields are labelled", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: MAIZE });
        await renderInventory();

        const editor = await openEditor("Maize");

        expect(within(editor).getByLabelText("Product name")).toHaveValue("Maize");
        expect(within(editor).getByLabelText("Price")).toHaveValue(12.5);
        expect(within(editor).getByLabelText("Unit")).toHaveValue("KG");
        expect(within(editor).getByLabelText("Price negotiable")).not.toBeChecked();
        expect(within(editor).getByRole("switch", { name: "Published" })).toBeChecked();
    });

    test("unpublishing a product in the editor saves it as a draft", async () => {
        listingsService.getListingById.mockResolvedValue({ listing: MAIZE });
        await renderInventory();

        const editor = await openEditor("Maize");
        await userEvent.click(within(editor).getByRole("switch", { name: "Published" }));
        await userEvent.click(within(editor).getByRole("button", { name: /save/i }));

        expect(listingsService.updateListing).toHaveBeenCalledWith(
            "maize-0001",
            expect.objectContaining({ status: "PAUSED" }),
        );
        await waitFor(() => expect(rowFor("Maize")).toHaveTextContent("Draft"));
        expect(within(rowFor("Maize")).getByText("Publish")).toBeInTheDocument();
    });

    test("a draft opens unpublished even when the latest listing can't be loaded", async () => {
        listingsService.getListingById.mockRejectedValue(new Error("Network down"));
        vi.spyOn(console, "error").mockImplementation(() => {});
        await renderInventory();

        const editor = await openEditor("Beans");

        expect(within(editor).getByRole("switch", { name: "Published" })).not.toBeChecked();
    });
});
