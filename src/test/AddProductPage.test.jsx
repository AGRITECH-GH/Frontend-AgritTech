/**
 * Acceptance tests for the Add Product page.
 * listingsService, categoriesService, auth and toasts are faked; the
 * navbar is stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { listingsService, categoriesService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import AddProduct from "@/pages/AddProduct";

vi.mock("@/lib", () => ({
    listingsService: {
        getListings: vi.fn(),
        createListing: vi.fn(),
        createDraft: vi.fn(),
        uploadListingImages: vi.fn(),
        bulkUploadCsv: vi.fn(),
    },
    categoriesService: { getCategories: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
const toast = { error: vi.fn(), success: vi.fn() };
vi.mock("@/context/useToast", () => ({ useToast: () => toast }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => <nav>Dashboard navbar</nav> }));

const FARMER_ID = "farmer-1";
const CATEGORIES = [
    { id: "cat-grains", name: "Grains" },
    { id: "cat-veg", name: "Vegetables", children: [{ id: "cat-leaf", name: "Leafy greens" }] },
];

const renderAddProduct = async () => {
    render(
        <MemoryRouter initialEntries={["/farmer/inventory/add-product"]}>
            <Routes>
                <Route path="/farmer/inventory/add-product" element={<AddProduct />} />
                <Route path="/farmer/inventory" element={<p>Inventory page</p>} />
            </Routes>
        </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByRole("option", { name: "Grains" })).toBeInTheDocument());
};

const fillRequiredFields = async () => {
    await userEvent.type(screen.getByLabelText("Product Name"), "  Maize  ");
    await userEvent.selectOptions(screen.getByLabelText("Category"), "cat-grains");
    await userEvent.type(screen.getByLabelText("Price per Unit (GHC)"), "12.5");
    await userEvent.type(screen.getByLabelText("Quantity"), "200");
    await userEvent.type(screen.getByLabelText("Storage Location"), "Tamale Warehouse");
};

const addProductButton = () => screen.getByRole("button", { name: "Add Product" });
const image = (name, sizeBytes = 1024, type = "image/jpeg") =>
    new File([new Uint8Array(sizeBytes)], name, { type });
const choosePhotos = (...files) => userEvent.upload(screen.getByLabelText(/Drag & drop images here/), files);

beforeAll(() => {
    URL.createObjectURL ??= () => "blob:preview";
    URL.revokeObjectURL ??= () => {};
});

beforeEach(() => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    useAuth.mockReturnValue({ user: { id: FARMER_ID } });
    categoriesService.getCategories.mockResolvedValue({ categories: CATEGORIES });
    listingsService.getListings.mockResolvedValue({
        listings: [
            { id: "a-1", title: "A", ownerId: FARMER_ID, status: "ACTIVE", quantity: 10, quantityAvailable: 10, pricePerUnit: 30 },
            { id: "b-1", title: "B", ownerId: FARMER_ID, status: "PAUSED", quantity: 10, quantityAvailable: 10, pricePerUnit: 15 },
        ],
    });
    listingsService.createListing.mockResolvedValue({ listing: { id: "new-1" } });
    listingsService.createDraft.mockResolvedValue({ listing: { id: "draft-1" } });
    listingsService.uploadListingImages.mockResolvedValue({ images: [] });
});

afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
});

describe("Add Product page: listing form", () => {
    test("lists the categories from the API", async () => {
        await renderAddProduct();

        expect(screen.getByRole("option", { name: "Vegetables" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Vegetables › Leafy greens" })).toHaveValue("cat-leaf");
    });

    test("shows every required-field error when submitted empty", async () => {
        await renderAddProduct();

        await userEvent.click(addProductButton());

        expect(screen.getByText("Product name is required")).toBeInTheDocument();
        expect(screen.getByText("Category is required")).toBeInTheDocument();
        expect(screen.getByText("Price must be greater than 0")).toBeInTheDocument();
        expect(screen.getByText("Quantity must be greater than 0")).toBeInTheDocument();
        expect(screen.getByText("Storage location is required")).toBeInTheDocument();
        expect(listingsService.createListing).not.toHaveBeenCalled();
    });

    test("typing in a field clears its error", async () => {
        await renderAddProduct();
        await userEvent.click(addProductButton());

        await userEvent.type(screen.getByLabelText("Product Name"), "M");

        expect(screen.queryByText("Product name is required")).not.toBeInTheDocument();
        expect(screen.getByText("Category is required")).toBeInTheDocument();
    });

    test("creates the listing with the form values, then returns to the inventory", async () => {
        await renderAddProduct();
        await fillRequiredFields();
        await userEvent.type(screen.getByLabelText("Minimum Order Quantity"), "5");
        await userEvent.click(screen.getByLabelText("Allow negotiation requests"));

        await userEvent.click(addProductButton());

        expect(listingsService.createListing).toHaveBeenCalledWith({
            title: "Maize",
            description: undefined,
            pricePerUnit: 12.5,
            quantity: 200,
            quantityAvailable: 200,
            unit: "KG",
            location: "Tamale Warehouse",
            listingType: "SELL",
            categoryId: "cat-grains",
            harvestDate: undefined,
            minimumOrderQty: 5,
            negotiable: true,
        });
        expect(await screen.findByText("Inventory page")).toBeInTheDocument();
    });

    test("sends the description when one is given", async () => {
        await renderAddProduct();
        await fillRequiredFields();
        await userEvent.type(screen.getByLabelText("Description (optional)"), "  Yellow, grade A  ");

        await userEvent.click(addProductButton());

        expect(listingsService.createListing).toHaveBeenCalledWith(
            expect.objectContaining({ description: "Yellow, grade A" }),
        );
    });

    test("confirms the new listing and returns to the inventory straight away", async () => {
        await renderAddProduct();
        await fillRequiredFields();

        await userEvent.click(addProductButton());

        expect(await screen.findByText("Inventory page")).toBeInTheDocument();
        expect(toast.success).toHaveBeenCalledWith('"Maize" was sent for review. Buyers will see it once it\'s approved.');
    });

    test("shows the dashboard navbar", async () => {
        await renderAddProduct();

        expect(screen.getByText("Dashboard navbar")).toBeInTheDocument();
    });

    test("sends the chosen unit and harvest date", async () => {
        await renderAddProduct();
        await fillRequiredFields();
        await userEvent.selectOptions(screen.getByLabelText("Unit"), "BAG");
        await userEvent.type(screen.getByLabelText("Harvest Date"), "2026-05-20");

        await userEvent.click(addProductButton());

        expect(listingsService.createListing).toHaveBeenCalledWith(
            expect.objectContaining({ unit: "BAG", harvestDate: "2026-05-20" }),
        );
    });

    test("a draft needs only a name and category", async () => {
        await renderAddProduct();
        await userEvent.type(screen.getByLabelText("Product Name"), "Beans");
        await userEvent.selectOptions(screen.getByLabelText("Category"), "cat-veg");

        await userEvent.click(screen.getByRole("button", { name: "Save Draft" }));

        expect(listingsService.createDraft).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Beans",
                categoryId: "cat-veg",
                pricePerUnit: undefined,
                quantity: undefined,
                location: "",
            }),
        );
        expect(listingsService.createListing).not.toHaveBeenCalled();
        expect(await screen.findByText("Inventory page")).toBeInTheDocument();
    });

    test("a draft still needs a name and category", async () => {
        await renderAddProduct();

        await userEvent.click(screen.getByRole("button", { name: "Save Draft" }));

        expect(screen.getByText("Product name is required")).toBeInTheDocument();
        expect(screen.getByText("Category is required")).toBeInTheDocument();
        expect(screen.queryByText("Price must be greater than 0")).not.toBeInTheDocument();
        expect(listingsService.createDraft).not.toHaveBeenCalled();
    });

    test("explains a permission error", async () => {
        listingsService.createListing.mockRejectedValue(Object.assign(new Error("Forbidden"), { status: 403 }));
        await renderAddProduct();
        await fillRequiredFields();

        await userEvent.click(addProductButton());

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "You do not have permission to create listings. Please log in with a FARMER account.",
        );
        expect(screen.queryByText("Inventory page")).not.toBeInTheDocument();
    });

    test("shows why creating the listing failed", async () => {
        listingsService.createListing.mockRejectedValue(new Error("Category not found"));
        await renderAddProduct();
        await fillRequiredFields();

        await userEvent.click(addProductButton());

        expect(await screen.findByRole("alert")).toHaveTextContent("Category not found");
        expect(addProductButton()).toBeEnabled();
    });

    test("cancel returns to the inventory without saving", async () => {
        await renderAddProduct();

        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByText("Inventory page")).toBeInTheDocument();
        expect(listingsService.createListing).not.toHaveBeenCalled();
    });
});

describe("Add Product page: photos", () => {
    test("shows previews of chosen photos and uploads them after creating the listing", async () => {
        await renderAddProduct();
        await fillRequiredFields();
        const photos = [image("a.jpg"), image("b.png", 2048, "image/png")];

        await choosePhotos(...photos);
        expect(screen.getByText("2 images selected")).toBeInTheDocument();
        expect(screen.getByText(/max 3 remaining/)).toBeInTheDocument();

        await userEvent.click(addProductButton());

        await waitFor(() => expect(listingsService.uploadListingImages).toHaveBeenCalledWith("new-1", photos));
    });

    test("a draft uploads its photos too", async () => {
        await renderAddProduct();
        await userEvent.type(screen.getByLabelText("Product Name"), "Beans");
        await userEvent.selectOptions(screen.getByLabelText("Category"), "cat-veg");
        const photo = image("beans.jpg");
        await choosePhotos(photo);

        await userEvent.click(screen.getByRole("button", { name: "Save Draft" }));

        await waitFor(() => expect(listingsService.uploadListingImages).toHaveBeenCalledWith("draft-1", [photo]));
        expect(toast.success).toHaveBeenCalledWith('"Beans" saved as a draft.');
    });

    test("says so when the listing is saved but its photos fail to upload", async () => {
        listingsService.uploadListingImages.mockRejectedValue(new Error("Storage unavailable"));
        vi.spyOn(console, "error").mockImplementation(() => {});
        await renderAddProduct();
        await fillRequiredFields();
        await choosePhotos(image("a.jpg"));

        await userEvent.click(addProductButton());

        expect(await screen.findByText("Inventory page")).toBeInTheDocument();
        expect(toast.error).toHaveBeenCalledWith(
            "\"Maize\" was saved, but its photos didn't upload. Edit it from your inventory to add them again.",
        );
        expect(toast.success).not.toHaveBeenCalled();
    });

    test("removing a photo drops it from the selection", async () => {
        await renderAddProduct();
        await choosePhotos(image("a.jpg"), image("b.jpg"));

        await userEvent.click(screen.getByRole("button", { name: "Remove image 1" }));

        expect(screen.getByText("1 image selected")).toBeInTheDocument();
    });

    test("rejects files that are not images", async () => {
        await renderAddProduct();

        await userEvent.upload(screen.getByLabelText(/Drag & drop images here/), [image("notes.pdf", 10, "application/pdf")], {
            applyAccept: false,
        });

        expect(screen.getByText("Only JPG, PNG, or WEBP images are allowed")).toBeInTheDocument();
        expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    });

    test("rejects more than five photos", async () => {
        await renderAddProduct();

        await choosePhotos(...Array.from({ length: 6 }, (_, i) => image(`p${i}.jpg`)));

        expect(screen.getByText("Maximum 5 images allowed")).toBeInTheDocument();
    });
});

describe("Add Product page: CSV bulk upload", () => {
    const csvInput = () => screen.getByLabelText("Upload CSV file");
    const uploadCsvButton = () => screen.getByRole("button", { name: "Upload CSV" });

    test("asks for a file first", async () => {
        await renderAddProduct();

        await userEvent.click(uploadCsvButton());

        expect(screen.getByText("Please select a CSV file first.")).toBeInTheDocument();
    });

    test("accepts only .csv files", async () => {
        await renderAddProduct();
        await userEvent.upload(csvInput(), new File(["x"], "list.txt", { type: "text/plain" }), { applyAccept: false });

        await userEvent.click(uploadCsvButton());

        expect(screen.getByText("Only .csv files are supported.")).toBeInTheDocument();
        expect(listingsService.bulkUploadCsv).not.toHaveBeenCalled();
    });

    test("reports the summary and lists failed rows", async () => {
        listingsService.bulkUploadCsv.mockResolvedValue({
            summary: { totalRows: 3, createdCount: 1, failedCount: 2 },
            results: [
                { row: 2, status: "created" },
                { row: 3, status: "failed", errors: ["location is required", "pricePerUnit must be > 0"] },
                { row: 4, status: "failed" },
            ],
        });
        await renderAddProduct();
        await userEvent.upload(csvInput(), new File(["a,b"], "listings.csv", { type: "text/csv" }));

        await userEvent.click(uploadCsvButton());

        expect(await screen.findByText("Processed 3 rows. Created 1, failed 2.")).toBeInTheDocument();
        const table = screen.getByRole("table");
        const rows = within(table).getAllByRole("row");
        expect(rows).toHaveLength(3);
        expect(rows[1]).toHaveTextContent("3location is required, pricePerUnit must be > 0");
        expect(rows[2]).toHaveTextContent("4Unknown validation error");
    });

    test("shows the error when the upload fails", async () => {
        listingsService.bulkUploadCsv.mockRejectedValue(new Error("File too large"));
        await renderAddProduct();
        await userEvent.upload(csvInput(), new File(["a,b"], "listings.csv", { type: "text/csv" }));

        await userEvent.click(uploadCsvButton());

        expect(await screen.findByText("File too large")).toBeInTheDocument();
    });
});

describe("Add Product page: summary", () => {
    test("shows the farmer's item count, drafts and value", async () => {
        await renderAddProduct();

        await waitFor(() => expect(screen.getByText("Total Items").parentElement).toHaveTextContent("2"));
        expect(screen.getByText("Drafts").parentElement).toHaveTextContent("1");
        expect(screen.getByText("Est. Value").parentElement).toHaveTextContent("₵450.00");
    });
});
