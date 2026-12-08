/**
 * Acceptance tests for the admin settings page (categories). The admin
 * service is faked; the admin layout is stubbed.
 */
import { render, screen, within, waitFor, fireEvent } from "@testing-library/react";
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
        iconUrl: "https://res.cloudinary.com/demo/veg.svg",
        isActive: true,
        children: [{ id: "c-leaf", name: "Leafy greens", description: "Kontomire and more" }],
    },
    { id: "c-grain", name: "Grains", description: "", isActive: true, children: [] },
];

const renderSettings = async () => {
    render(<AdminSettings />);
    await screen.findByText("Vegetables");
    return userEvent.setup();
};

const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
const rowNames = () => rows().map((row) => within(row).getAllByRole("rowheader")[0].textContent);
const dialog = () => screen.getByRole("dialog");
const openCreate = async (user) => {
    await user.click(screen.getByRole("button", { name: "Create Category" }));
    return dialog();
};
const openEdit = async (user, name) => {
    await user.click(screen.getByRole("button", { name: `Edit ${name}` }));
    return dialog();
};

beforeEach(() => {
    vi.clearAllMocks();
    adminService.getCategories.mockResolvedValue({ categories: CATEGORIES });
    adminService.createCategory.mockResolvedValue({ category: { id: "c-new" } });
    adminService.updateCategory.mockResolvedValue({ category: {} });
});

describe("AdminSettings page", () => {
    test("lists categories by name, each followed by its subcategories", async () => {
        await renderSettings();
        expect(screen.getByRole("heading", { level: 1, name: "System Settings" })).toBeInTheDocument();
        expect(rowNames()).toEqual(["Grains", "Vegetables", "↳Leafy greens, subcategory of Vegetables"]);
        expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
            "Name", "Description", "Subcategories", "Actions",
        ]);
        const veg = rows()[1];
        expect(within(veg).getByText("Leafy and root vegetables")).toBeInTheDocument();
        expect(within(veg).getByText("1")).toBeInTheDocument();
        expect(within(rows()[0]).getAllByText("-")).toHaveLength(1);
        expect(within(rows()[2]).getByText("Kontomire and more")).toBeInTheDocument();
    });

    test("shows each category's icon and drops one that won't load", async () => {
        const { container } = render(<AdminSettings />);
        await screen.findByText("Vegetables");
        const icon = container.querySelector('img[src="https://res.cloudinary.com/demo/veg.svg"]');
        expect(icon).toHaveAttribute("alt", "");
        fireEvent.error(icon);
        expect(container.querySelector("img")).toBeNull();
    });

    test("says when there are no categories", async () => {
        adminService.getCategories.mockResolvedValue({ categories: [] });
        render(<AdminSettings />);
        expect(await screen.findByText(/No categories yet/)).toBeInTheDocument();
    });

    test("shows the error when categories can't be loaded", async () => {
        adminService.getCategories.mockRejectedValue(new Error("Forbidden"));
        render(<AdminSettings />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Forbidden");
    });

    test("creates a subcategory under a parent picked by name and reloads the list", async () => {
        const user = await renderSettings();
        const form = await openCreate(user);
        expect(form).toHaveAccessibleName("Create Category");
        await user.type(within(form).getByLabelText("Name"), "  Tubers  ");
        await user.type(within(form).getByLabelText("Description (optional)"), "Yam and cassava");
        const parent = within(form).getByLabelText("Parent category");
        expect(within(parent).getAllByRole("option").map((o) => o.textContent)).toEqual([
            "None: a top-level category", "Grains", "Vegetables",
        ]);
        await user.selectOptions(parent, "Vegetables");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));

        await waitFor(() =>
            expect(adminService.createCategory).toHaveBeenCalledWith({
                name: "Tubers",
                description: "Yam and cassava",
                iconUrl: undefined,
                parentId: "c-veg",
            }),
        );
        expect(await screen.findByText("Created “Tubers”.")).toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(adminService.getCategories).toHaveBeenCalledTimes(2);
    });

    test("needs a name to create a category", async () => {
        const user = await renderSettings();
        const form = await openCreate(user);
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        expect(within(form).getByRole("alert")).toHaveTextContent("Category name is required.");
        expect(adminService.createCategory).not.toHaveBeenCalled();
    });

    test("won't create a name already in use, subcategories included", async () => {
        const user = await renderSettings();
        const form = await openCreate(user);
        await user.type(within(form).getByLabelText("Name"), "leafy GREENS");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        expect(within(form).getByRole("alert")).toHaveTextContent("A category named “leafy GREENS” already exists.");
        expect(adminService.createCategory).not.toHaveBeenCalled();

        await user.type(within(form).getByLabelText("Name"), "!");
        expect(within(form).queryByRole("alert")).not.toBeInTheDocument();
    });

    test("only accepts icons hosted on Cloudinary", async () => {
        const user = await renderSettings();
        const form = await openCreate(user);
        await user.type(within(form).getByLabelText("Name"), "Tubers");
        await user.type(within(form).getByLabelText("Icon URL (optional)"), "https://example.com/yam.png");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        expect(within(form).getByRole("alert")).toHaveTextContent(/hosted on Cloudinary/);
        expect(adminService.createCategory).not.toHaveBeenCalled();
    });

    test("explains a failed create without server jargon", async () => {
        adminService.createCategory.mockRejectedValue(Object.assign(new Error("Internal server error"), { status: 500 }));
        const user = await renderSettings();
        const form = await openCreate(user);
        await user.type(within(form).getByLabelText("Name"), "Tubers");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        expect(await within(form).findByRole("alert")).toHaveTextContent(
            "We couldn't create the category. Check that no other category has this name, then try again.",
        );
    });

    test("says when a category was created but the list couldn't be reloaded", async () => {
        const user = await renderSettings();
        adminService.getCategories.mockRejectedValue(new Error("offline"));
        const form = await openCreate(user);
        await user.type(within(form).getByLabelText("Name"), "Tubers");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        expect(await screen.findByText(/Created “Tubers”\. The list couldn't be reloaded/)).toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    test("closes a dialog with Escape and clears the last notice on the next action", async () => {
        const user = await renderSettings();
        let form = await openCreate(user);
        await user.type(within(form).getByLabelText("Name"), "Tubers");
        await user.click(within(form).getByRole("button", { name: "Create Category" }));
        await screen.findByText("Created “Tubers”.");

        await openEdit(user, "Grains");
        expect(screen.queryByText("Created “Tubers”.")).not.toBeInTheDocument();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        form = await openCreate(user);
        expect(within(form).getByLabelText("Name")).toHaveValue("");
    });

    test("edits a category with its current values filled in", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Vegetables");

        expect(form).toHaveAccessibleName("Edit Category");
        expect(within(form).getByLabelText("Name")).toHaveValue("Vegetables");
        expect(within(form).getByLabelText("Icon URL (optional)")).toHaveValue("https://res.cloudinary.com/demo/veg.svg");
        expect(within(form).getByText("None: a top-level category")).toBeInTheDocument();
        expect(within(form).queryByText(/Category ID/)).not.toBeInTheDocument();
        expect(within(form).getByRole("checkbox", { name: /show in marketplace/i })).toBeChecked();

        await user.clear(within(form).getByLabelText("Name"));
        await user.type(within(form).getByLabelText("Name"), "Veg");
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));

        await waitFor(() =>
            expect(adminService.updateCategory).toHaveBeenCalledWith("c-veg", {
                name: "Veg",
                description: "Leafy and root vegetables",
                iconUrl: "https://res.cloudinary.com/demo/veg.svg",
                parentId: null,
                isActive: true,
            }),
        );
        expect(await screen.findByText("Saved “Veg”.")).toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    test("edits a subcategory and shows the parent it sits under", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Leafy greens");
        expect(within(form).getByText("Vegetables")).toBeInTheDocument();
        expect(within(form).queryByRole("combobox")).not.toBeInTheDocument();
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));
        await waitFor(() =>
            expect(adminService.updateCategory).toHaveBeenCalledWith("c-leaf", expect.objectContaining({ parentId: "c-veg" })),
        );
    });

    test("warns that emptied fields won't be cleared yet", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Vegetables");
        await user.clear(within(form).getByLabelText("Description (optional)"));
        expect(within(form).getByText(/Emptying the description isn't saved yet/)).toBeInTheDocument();
        await user.clear(within(form).getByLabelText("Icon URL (optional)"));
        expect(within(form).getByText(/Emptying the description and icon isn't saved yet/)).toBeInTheDocument();
    });

    test("won't rename a category to another's name, but keeps its own", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Grains");
        await user.clear(within(form).getByLabelText("Name"));
        await user.type(within(form).getByLabelText("Name"), "Vegetables");
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));
        expect(within(form).getByRole("alert")).toHaveTextContent("already exists");

        await user.clear(within(form).getByLabelText("Name"));
        await user.type(within(form).getByLabelText("Name"), "GRAINS");
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));
        await waitFor(() => expect(adminService.updateCategory).toHaveBeenCalled());
    });

    test("asks before hiding a category, naming it and its subcategories", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Vegetables");
        await user.click(within(form).getByRole("checkbox", { name: /show in marketplace/i }));
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));

        const confirm = screen.getByRole("alertdialog", { name: "Hide “Vegetables”?" });
        expect(confirm).toHaveAccessibleDescription(/its subcategory will be hidden too.*can't be shown again from here/);
        expect(adminService.updateCategory).not.toHaveBeenCalled();

        await user.click(within(confirm).getByRole("button", { name: "Keep showing" }));
        expect(screen.getByRole("checkbox", { name: /show in marketplace/i })).toBeChecked();

        await user.click(screen.getByRole("checkbox", { name: /show in marketplace/i }));
        await user.click(screen.getByRole("button", { name: "Save Changes" }));
        await user.click(screen.getByRole("button", { name: "Hide Vegetables" }));
        await waitFor(() =>
            expect(adminService.updateCategory).toHaveBeenCalledWith("c-veg", expect.objectContaining({ isActive: false })),
        );
        expect(await screen.findByText("Hid “Vegetables” from the marketplace.")).toBeInTheDocument();
    });

    test("needs a name to save an edit", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Grains");
        await user.clear(within(form).getByLabelText("Name"));
        await user.click(within(form).getByRole("button", { name: "Save Changes" }));
        expect(within(form).getByRole("alert")).toHaveTextContent("Category name is required.");
        expect(adminService.updateCategory).not.toHaveBeenCalled();
    });

    test("cancelling an edit changes nothing", async () => {
        const user = await renderSettings();
        const form = await openEdit(user, "Grains");
        await user.click(within(form).getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(adminService.updateCategory).not.toHaveBeenCalled();
    });
});
