/**
 * Acceptance tests for the admin settings page (categories). The admin
 * service is faked; the admin layout is stubbed.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { adminService } from "@/lib";
import AdminSettings from "@/pages/AdminSettings";

vi.mock("@/lib", () => ({
    adminService: {
        getCategories: vi.fn(),
        createCategory: vi.fn(),
        updateCategory: vi.fn(),
    },
}));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const CATEGORIES = [
    {
        id: "c-veg",
        name: "Vegetables",
        description: "Leafy and root vegetables",
        iconUrl: "https://icons.test/veg.svg",
        isActive: true,
        children: [{ id: "c-leaf", name: "Leafy greens" }],
    },
    { id: "c-grain", name: "Grains", description: "", isActive: true, children: [] },
];

const renderSettings = async () => {
    render(<AdminSettings />);
    await screen.findByText("Vegetables");
    return userEvent.setup();
};

const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);

beforeEach(() => {
    vi.clearAllMocks();
    adminService.getCategories.mockResolvedValue({ categories: CATEGORIES });
    adminService.createCategory.mockResolvedValue({ category: { id: "c-new" } });
    adminService.updateCategory.mockResolvedValue({ category: {} });
});

describe("AdminSettings page", () => {
    test("lists categories with description and number of subcategories", async () => {
        await renderSettings();
        expect(screen.getByRole("heading", { level: 1, name: "System Settings" })).toBeInTheDocument();
        const veg = rows().find((row) => within(row).queryByText("Vegetables"));
        expect(within(veg).getByText("Leafy and root vegetables")).toBeInTheDocument();
        expect(within(veg).getByText("1")).toBeInTheDocument();
        const grain = rows().find((row) => within(row).queryByText("Grains"));
        expect(within(grain).getByText("-")).toBeInTheDocument();
    });

    test("says when there are no categories", async () => {
        adminService.getCategories.mockResolvedValue({ categories: [] });
        render(<AdminSettings />);
        expect(await screen.findByText("No categories found.")).toBeInTheDocument();
    });

    test("shows the error when categories can't be loaded", async () => {
        adminService.getCategories.mockRejectedValue(new Error("Forbidden"));
        render(<AdminSettings />);
        expect(await screen.findByText("Forbidden")).toBeInTheDocument();
    });

    test("creates a category and reloads the list", async () => {
        const user = await renderSettings();
        await user.click(screen.getByRole("button", { name: "Create Category" }));
        await user.type(screen.getByPlaceholderText("Name"), "  Tubers  ");
        await user.type(screen.getByPlaceholderText("Description"), "Yam and cassava");
        await user.click(within(screen.getByRole("heading", { level: 3 }).parentElement.parentElement).getByRole("button", { name: "Create Category" }));

        await waitFor(() =>
            expect(adminService.createCategory).toHaveBeenCalledWith({
                name: "Tubers",
                description: "Yam and cassava",
                iconUrl: undefined,
                parentId: null,
            }),
        );
        expect(await screen.findByText("Category created successfully.")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
        expect(adminService.getCategories).toHaveBeenCalledTimes(2);
    });

    test("needs a name to create a category", async () => {
        const user = await renderSettings();
        await user.click(screen.getByRole("button", { name: "Create Category" }));
        const dialog = screen.getByRole("heading", { level: 3 }).parentElement.parentElement;
        await user.click(within(dialog).getByRole("button", { name: "Create Category" }));
        expect(screen.getByText("Category name is required.")).toBeInTheDocument();
        expect(adminService.createCategory).not.toHaveBeenCalled();
    });

    test("shows why creating failed", async () => {
        adminService.createCategory.mockRejectedValue(new Error("Internal server error"));
        const user = await renderSettings();
        await user.click(screen.getByRole("button", { name: "Create Category" }));
        await user.type(screen.getByPlaceholderText("Name"), "Grains");
        const dialog = screen.getByRole("heading", { level: 3 }).parentElement.parentElement;
        await user.click(within(dialog).getByRole("button", { name: "Create Category" }));
        expect(await screen.findByText("Internal server error")).toBeInTheDocument();
    });

    test("edits a category with its current values filled in", async () => {
        const user = await renderSettings();
        const veg = rows().find((row) => within(row).queryByText("Vegetables"));
        await user.click(within(veg).getByRole("button", { name: "Edit" }));

        expect(screen.getByRole("heading", { level: 3, name: "Edit Category" })).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Name")).toHaveValue("Vegetables");
        expect(screen.getByPlaceholderText("Icon URL")).toHaveValue("https://icons.test/veg.svg");
        expect(screen.getByRole("checkbox")).toBeChecked();

        await user.clear(screen.getByPlaceholderText("Name"));
        await user.type(screen.getByPlaceholderText("Name"), "Veg");
        await user.click(screen.getByRole("checkbox"));
        await user.click(screen.getByRole("button", { name: "Save Changes" }));

        await waitFor(() =>
            expect(adminService.updateCategory).toHaveBeenCalledWith("c-veg", {
                name: "Veg",
                description: "Leafy and root vegetables",
                iconUrl: "https://icons.test/veg.svg",
                parentId: null,
                isActive: false,
            }),
        );
        expect(await screen.findByText("Category updated successfully.")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Edit Category" })).not.toBeInTheDocument();
    });

    test("needs a name to save an edit", async () => {
        const user = await renderSettings();
        const grain = rows().find((row) => within(row).queryByText("Grains"));
        await user.click(within(grain).getByRole("button", { name: "Edit" }));
        await user.clear(screen.getByPlaceholderText("Name"));
        await user.click(screen.getByRole("button", { name: "Save Changes" }));
        expect(screen.getByText("Category name is required.")).toBeInTheDocument();
        expect(adminService.updateCategory).not.toHaveBeenCalled();
    });

    test("cancelling an edit changes nothing", async () => {
        const user = await renderSettings();
        const grain = rows().find((row) => within(row).queryByText("Grains"));
        await user.click(within(grain).getByRole("button", { name: "Edit" }));
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("heading", { name: "Edit Category" })).not.toBeInTheDocument();
        expect(adminService.updateCategory).not.toHaveBeenCalled();
    });
});
