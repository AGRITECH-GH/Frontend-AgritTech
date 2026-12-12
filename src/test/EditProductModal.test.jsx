/**
 * The product editor on its own: what it shows, what it checks, what it
 * hands back to save and upload, and what happens when either fails.
 */
import { render, screen, within } from "@testing-library/react";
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
  imageUrls: [],
};

const image = (name, type = "image/png", size = 1000) => new File([new Uint8Array(size)], name, { type });

const renderEditor = (props = {}) => {
  const handlers = {
    onClose: vi.fn(),
    onSave: vi.fn().mockResolvedValue(undefined),
    onUploadImages: vi.fn().mockResolvedValue(undefined),
  };
  render(<EditProductModal product={MAIZE} {...handlers} {...props} />);
  return { user: userEvent.setup({ applyAccept: false }), ...handlers, ...props };
};

const field = (label) => screen.getByLabelText(label);
const save = (user) => user.click(screen.getByRole("button", { name: "Save changes" }));
const fileInput = () => document.querySelector('input[type="file"]');
const retype = async (user, label, text) => {
  await user.clear(field(label));
  if (text !== "") await user.type(field(label), text);
};

test("opens as a labelled dialog filled with the product, in its own unit", () => {
  renderEditor();
  expect(screen.getByRole("dialog", { name: "Edit product" })).toBeInTheDocument();
  expect(field("Product name")).toHaveValue("Maize");
  expect(field("Description")).toHaveValue("Dry white maize");
  expect(field("Price")).toHaveValue(12.5);
  expect(field("In stock")).toHaveValue(80);
  expect(field(/Minimum order/)).toHaveValue(5);
  expect(field("Unit")).toHaveDisplayValue("bag");
  expect(screen.getByText("/ bag")).toBeInTheDocument();
  expect(field("Price negotiable")).toBeChecked();
  expect(screen.getByRole("switch", { name: "Published" })).toBeChecked();
});

test("a product with no minimum order leaves that field empty", () => {
  renderEditor({ product: { ...MAIZE, minimumOrderQty: 0 } });
  expect(field(/Minimum order/)).toHaveValue(null);
});

test("saves the edit with numbers as numbers and no category, then closes", async () => {
  const { user, onSave, onClose, onUploadImages } = renderEditor();
  await retype(user, "Product name", "  Yellow maize ");
  await retype(user, "Price", "15.75");
  await retype(user, "In stock", "40");
  await user.selectOptions(field("Unit"), "KG");
  await user.click(field("Price negotiable"));
  await user.click(screen.getByRole("switch", { name: "Published" }));
  await save(user);

  expect(onSave).toHaveBeenCalledWith({
    title: "Yellow maize",
    description: "Dry white maize",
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

test("an empty minimum order isn't sent, so the server doesn't refuse it", async () => {
  const { user, onSave } = renderEditor();
  await retype(user, /Minimum order/, "");
  await save(user);
  expect(onSave.mock.calls[0][0]).not.toHaveProperty("minimumOrderQty");
});

test("a cleared number field stays empty while typing", async () => {
  const { user } = renderEditor();
  await retype(user, "Price", "");
  expect(field("Price")).toHaveValue(null);
  await user.type(field("Price"), "5");
  expect(field("Price")).toHaveValue(5);
});

test.each([
  ["Product name", "", "Enter the product's name."],
  ["Description", "", "A description can't be removed yet. Change it instead."],
  ["Price", "0", "Enter a price above 0."],
  ["In stock", "", "Enter how much you have in stock."],
  ["In stock", "0", "Marking a product sold out isn't possible yet. Switch off Published to hide it from buyers instead."],
  [/Minimum order/, "0", "Enter a minimum above 0, or leave it empty."],
  [/Minimum order/, "90", "The minimum order can't be more than you have in stock."],
])("%s set to %j shows its problem under the field and focuses it", async (label, value, message) => {
  const { user, onSave, onClose } = renderEditor();
  await retype(user, label, value);
  await save(user);
  expect(field(label)).toHaveAttribute("aria-invalid", "true");
  expect(field(label)).toHaveAccessibleDescription(expect.stringContaining(message));
  expect(field(label)).toHaveFocus();
  expect(onSave).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

test("typing in a field clears its problem", async () => {
  const { user } = renderEditor();
  await retype(user, "Product name", "");
  await save(user);
  await user.type(field("Product name"), "M");
  expect(field("Product name")).toHaveAttribute("aria-invalid", "false");
  expect(screen.queryByText("Enter the product's name.")).not.toBeInTheDocument();
});

test("a failed save stays open and says why, next to the buttons", async () => {
  const { user, onClose } = renderEditor({ onSave: vi.fn().mockRejectedValue(new Error("Listing not found")) });
  await save(user);
  expect(await screen.findByRole("alert")).toHaveTextContent("Listing not found");
  expect(onClose).not.toHaveBeenCalled();
});

test("shows the product's current photos and how many more it can take", () => {
  renderEditor({ product: { ...MAIZE, imageUrls: ["/a.jpg", "/b.jpg"] } });
  expect(within(screen.getByRole("list", { name: "Current photos" })).getAllByRole("img")).toHaveLength(2);
  expect(screen.getByText("JPG, PNG or WEBP, up to 5 MB each. You can add 3 more.")).toBeInTheDocument();
});

test("chosen photos are listed, can be removed by name, and upload after saving", async () => {
  const { user, onSave, onUploadImages, onClose } = renderEditor();
  await user.upload(fileInput(), [image("a.png"), image("b.png")]);
  const chosen = screen.getByRole("list", { name: "Photos to add" });
  expect(chosen).toHaveTextContent("a.png");

  await user.click(screen.getByRole("button", { name: "Remove a.png" }));
  expect(chosen).not.toHaveTextContent("a.png");

  await save(user);
  expect(onSave).toHaveBeenCalled();
  expect(onUploadImages).toHaveBeenCalledWith([expect.objectContaining({ name: "b.png" })]);
  expect(onClose).toHaveBeenCalled();
});

test("photos chosen in two goes add up", async () => {
  const { user } = renderEditor();
  await user.upload(fileInput(), [image("a.png")]);
  await user.upload(fileInput(), [image("b.png")]);
  expect(screen.getByRole("list", { name: "Photos to add" }).querySelectorAll("li")).toHaveLength(2);
});

test.each([
  [[image("a.gif", "image/gif")], "Only JPG, JPEG, PNG, and WEBP images are allowed."],
  [[image("big.png", "image/png", 6 * 1024 * 1024)], "Each image must be 5MB or smaller."],
  [["1", "2", "3", "4"].map((n) => image(`${n}.png`)), "You can add 3 more photos."],
])("refuses unsuitable photos", async (files, message) => {
  const { user } = renderEditor({ product: { ...MAIZE, imageUrls: ["/a.jpg", "/b.jpg"] } });
  await user.upload(fileInput(), files);
  expect(screen.getByRole("alert")).toHaveTextContent(message);
  expect(screen.queryByRole("list", { name: "Photos to add" })).not.toBeInTheDocument();
});

test("a product with five photos can't take more", () => {
  renderEditor({ product: { ...MAIZE, imageUrls: ["1", "2", "3", "4", "5"].map((n) => `/${n}.jpg`) } });
  expect(fileInput()).toBeDisabled();
  expect(screen.getByText(/That's the most this product can have/)).toBeInTheDocument();
});

test("if the photos fail after saving, it stays open and trying again only uploads them", async () => {
  const onUploadImages = vi.fn().mockRejectedValueOnce(Object.assign(new Error("File too large"), { status: 413 })).mockResolvedValue(undefined);
  const { user, onSave, onClose } = renderEditor({ onUploadImages });
  await user.upload(fileInput(), [image("a.png")]);
  await save(user);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Your changes were saved, but the photos didn't upload. File too large",
  );
  expect(onClose).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Try uploading again" }));
  expect(onSave).toHaveBeenCalledTimes(1);
  expect(onUploadImages).toHaveBeenCalledTimes(2);
  expect(onClose).toHaveBeenCalled();
});

test("while saving, the buttons are disabled and say so", async () => {
  const { user } = renderEditor({ onSave: vi.fn(() => new Promise(() => {})) });
  await save(user);
  expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
});

test("Cancel and Escape both close without saving", async () => {
  const { user, onClose, onSave } = renderEditor();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(2);
  expect(onSave).not.toHaveBeenCalled();
});
