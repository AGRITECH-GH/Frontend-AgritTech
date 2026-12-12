/**
 * Acceptance tests for the product editor on its own: what it shows,
 * what it checks, and what it hands back to save and upload.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditProductModal from "@/components/dashboard/EditProductModal";

const MAIZE = {
  id: "maize-1",
  title: "Maize",
  description: "Dry white maize",
  category: "Grains",
  pricePerUnit: 12.5,
  quantityAvailable: 80,
  minimumOrderQty: 5,
  negotiable: true,
  unit: "BAG",
  status: "active",
};

const image = (name, type = "image/png", size = 1000) => new File([new Uint8Array(size)], name, { type });

const renderEditor = (props = {}) => {
  const handlers = {
    onClose: vi.fn(),
    onSave: vi.fn().mockResolvedValue(undefined),
    onUploadImages: vi.fn().mockResolvedValue(undefined),
  };
  render(<EditProductModal product={MAIZE} isSaving={false} {...handlers} {...props} />);
  return { user: userEvent.setup({ applyAccept: false }), ...handlers, ...props };
};

const field = (label) => screen.getByLabelText(label);
const save = (user) => user.click(screen.getByRole("button", { name: /save/i }));

test("opens as a labelled dialog filled with the product", () => {
  renderEditor();
  expect(screen.getByRole("dialog", { name: "Edit Product" })).toBeInTheDocument();
  expect(field("Product Name")).toHaveValue("Maize");
  expect(field("Description")).toHaveValue("Dry white maize");
  expect(field("Price Per Unit")).toHaveValue(12.5);
  expect(field("Quantity Available")).toHaveValue(80);
  expect(field("Minimum Order Quantity")).toHaveValue(5);
  expect(field("Unit")).toHaveValue("BAG");
  expect(field("Price Negotiable")).toBeChecked();
  expect(screen.getByRole("switch", { name: "Published" })).toBeChecked();
  expect(screen.getByText("Visible to buyers on the marketplace.")).toBeInTheDocument();
});

test("missing values start empty or at sensible defaults", () => {
  renderEditor({ product: { id: "x" } });
  expect(field("Product Name")).toHaveValue("");
  expect(field("Price Per Unit")).toHaveValue(0);
  expect(field("Unit")).toHaveValue("KG");
  expect(field("Price Negotiable")).not.toBeChecked();
  expect(screen.getByRole("switch", { name: "Published" })).toBeChecked();
});

test("saves every field as edited, with numbers as numbers, then closes", async () => {
  const { user, onSave, onClose, onUploadImages } = renderEditor();
  await user.clear(field("Product Name"));
  await user.type(field("Product Name"), "Yellow maize");
  await user.clear(field("Price Per Unit"));
  await user.type(field("Price Per Unit"), "15.75");
  await user.clear(field("Quantity Available"));
  await user.type(field("Quantity Available"), "40");
  await user.selectOptions(field("Unit"), "KG");
  await user.click(field("Price Negotiable"));
  await user.click(screen.getByRole("switch", { name: "Published" }));
  expect(screen.getByText("Saved as a draft and hidden from buyers.")).toBeInTheDocument();
  await save(user);

  expect(onSave).toHaveBeenCalledWith({
    title: "Yellow maize",
    description: "Dry white maize",
    category: "Grains",
    pricePerUnit: 15.75,
    quantityAvailable: 40,
    minimumOrderQty: 5,
    negotiable: false,
    unit: "KG",
    status: "draft",
  });
  expect(onUploadImages).not.toHaveBeenCalled();
  expect(onClose).toHaveBeenCalled();
});

test.each([
  ["Product Name", "", "Product name is required."],
  ["Price Per Unit", "0", "Price must be greater than 0."],
])("checks %s before saving", async (label, value, message) => {
  const { user, onSave, onClose } = renderEditor();
  await user.clear(field(label));
  if (value) await user.type(field(label), value);
  await save(user);
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

test("typing again clears the error", async () => {
  const { user } = renderEditor();
  await user.clear(field("Product Name"));
  await save(user);
  await user.type(field("Product Name"), "M");
  expect(screen.queryByText("Product name is required.")).not.toBeInTheDocument();
});

test("a failed save stays open and shows the server's message", async () => {
  const { user, onClose } = renderEditor({ onSave: vi.fn().mockRejectedValue(new Error("Invalid minimum order quantity")) });
  await save(user);
  expect(await screen.findByText("Invalid minimum order quantity")).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();
});

test("chosen images are listed, can be removed, and upload after saving", async () => {
  const { user, onSave, onUploadImages, onClose } = renderEditor();
  const input = document.querySelector('input[type="file"]');
  await user.upload(input, [image("a.png"), image("b.png")]);
  expect(screen.getByText("a.png")).toBeInTheDocument();
  expect(screen.getByText("b.png")).toBeInTheDocument();

  await user.click(screen.getByText("a.png").nextSibling);
  expect(screen.queryByText("a.png")).not.toBeInTheDocument();

  await save(user);
  expect(onSave).toHaveBeenCalled();
  expect(onUploadImages).toHaveBeenCalledWith([expect.objectContaining({ name: "b.png" })]);
  expect(onClose).toHaveBeenCalled();
});

test.each([
  [[image("a.gif", "image/gif")], "Only JPG, JPEG, PNG, and WEBP images are allowed."],
  [[image("big.png", "image/png", 6 * 1024 * 1024)], "Each image must be 5MB or smaller."],
  [["1", "2", "3", "4", "5", "6"].map((n) => image(`${n}.png`)), "Maximum 5 images allowed."],
])("refuses unsuitable images", async (files, message) => {
  const { user } = renderEditor();
  await user.upload(document.querySelector('input[type="file"]'), files);
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(screen.queryByText(files[0].name)).not.toBeInTheDocument();
});

test("if the images fail after saving, it stays open and says so", async () => {
  const { user, onClose } = renderEditor({ onUploadImages: vi.fn().mockRejectedValue(new Error("")) });
  await user.upload(document.querySelector('input[type="file"]'), [image("a.png")]);
  await save(user);
  expect(
    await screen.findByText("Product saved, but images failed to upload. You can retry from the inventory page."),
  ).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();
});

test("Cancel and the close button both close without saving", async () => {
  const { user, onClose, onSave } = renderEditor();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalledTimes(2);
  expect(onSave).not.toHaveBeenCalled();
});

test("while saving, the buttons are disabled and say so", () => {
  renderEditor({ isSaving: true });
  expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
});
