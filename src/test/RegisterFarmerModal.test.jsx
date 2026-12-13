/**
 * An agent registering a farmer: the form, what it checks and when, what
 * it hands to onSubmit, and where a failure is shown.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RegisterFarmerModal from "@/components/agent/RegisterFarmerModal";

const doc = (name, type = "image/png", size = 10) => new File([new Uint8Array(size)], name, { type });

const renderModal = (props = {}) => {
  const handlers = { onClose: vi.fn(), onSubmit: vi.fn().mockResolvedValue({ success: true, name: "Ama Mensah" }) };
  render(<RegisterFarmerModal isSubmitting={false} {...handlers} {...props} />);
  return { user: userEvent.setup({ applyAccept: false }), ...handlers, ...props };
};

const field = (label) => screen.getByLabelText(label, { selector: "input, select" });

const fillDetails = async (user, overrides = {}) => {
  const values = {
    "Full name": "Ama Mensah",
    Email: "ama@example.test",
    "Temporary password": "harvest2026",
    "Phone number": "020 123 4567",
    ...overrides,
  };
  for (const [label, value] of Object.entries(values)) {
    await user.clear(field(label));
    if (value) await user.type(field(label), value);
  }
  await user.selectOptions(field("Region"), "Ashanti");
};

const attachDocuments = async (user) => {
  await user.upload(field("National ID"), doc("id.png"));
  await user.upload(field("Farm registration"), doc("farm.pdf", "application/pdf"));
  await user.upload(field("Business certificate"), doc("cert.jpg", "image/jpeg"));
};

const register = (user) => user.click(screen.getByRole("button", { name: "Register farmer" }));

test("opens as a labelled dialog listing every region", () => {
  renderModal();
  expect(screen.getByRole("dialog", { name: "Register a farmer" })).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "Ashanti" })).toBeInTheDocument();
  expect(screen.getByRole("group", { name: "Their documents" })).toBeInTheDocument();
});

test("Register is always available, and pressing it early says what's missing", async () => {
  const { user, onSubmit } = renderModal();
  await register(user);

  expect(onSubmit).not.toHaveBeenCalled();
  expect(field("Full name")).toHaveFocus();
  expect(field("Full name")).toHaveAccessibleDescription(expect.stringContaining("Enter the farmer's full name."));
  expect(field("Region")).toHaveAccessibleDescription("Choose the farmer's region.");
  expect(field("National ID")).toHaveAccessibleDescription(
    expect.stringContaining("Add a photo or PDF of their national ID."),
  );
  expect(field("Email")).toHaveAttribute("aria-invalid", "true");
});

test.each([
  ["Email", "ama@", "Enter an email address like name@example.com."],
  ["Temporary password", "harvesting", "Use at least 8 characters, including a number."],
  ["Temporary password", "short1", "Use at least 8 characters, including a number."],
  ["Phone number", "(((((((", "Enter a phone number like 020 123 4567 or +233 20 123 4567."],
  ["Phone number", "12345", "Enter a phone number like 020 123 4567 or +233 20 123 4567."],
])("leaving %s as %j says what's wrong", async (label, value, message) => {
  const { user } = renderModal();
  await user.type(field(label), value);
  await user.tab();
  expect(field(label)).toHaveAccessibleDescription(expect.stringContaining(message));

  await user.type(field(label), "x");
  expect(field(label)).toHaveAttribute("aria-invalid", "false");
});

test("tabbing past an empty field doesn't complain yet", async () => {
  const { user } = renderModal();
  await user.click(field("Full name"));
  await user.tab();
  expect(field("Full name")).toHaveAttribute("aria-invalid", "false");
});

test.each(["+233 20 123 4567", "0201234567", "020-123-4567"])("accepts the phone number %s", async (phone) => {
  const { user, onSubmit } = renderModal();
  await fillDetails(user, { "Phone number": phone });
  await attachDocuments(user);
  await register(user);
  expect(onSubmit).toHaveBeenCalled();
});

test("the password can be shown to copy it for the farmer", async () => {
  const { user } = renderModal();
  expect(field("Temporary password")).toHaveAttribute("type", "password");
  expect(field("Temporary password")).toHaveAttribute("autocomplete", "new-password");
  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(field("Temporary password")).toHaveAttribute("type", "text");
  expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
});

test("a chosen document shows its name and can be removed", async () => {
  const { user } = renderModal();
  await user.upload(field("National ID"), doc("id.png"));
  expect(screen.getByText("id.png")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove id.png" }));
  expect(screen.queryByText("id.png")).not.toBeInTheDocument();
});

test.each([
  [doc("id.heic", "image/heic"), "Use a JPG, PNG or WEBP photo, or a PDF."],
  [doc("id.gif", "image/gif"), "Use a JPG, PNG or WEBP photo, or a PDF."],
  [doc("big.jpg", "image/jpeg", 11 * 1024 * 1024), "That file is over 10 MB. Use a smaller photo or PDF."],
])("refuses a document the server wouldn't take", async (file, message) => {
  const { user } = renderModal();
  await user.upload(field("National ID"), file);
  expect(field("National ID")).toHaveAccessibleDescription(expect.stringContaining(message));
  expect(screen.queryByText(file.name)).not.toBeInTheDocument();
});

test("sends the details and documents as form data, trimmed", async () => {
  const { user, onSubmit } = renderModal();
  await fillDetails(user, { "Full name": "  Ama Mensah  " });
  await attachDocuments(user);
  await register(user);

  const sent = onSubmit.mock.calls[0][0];
  expect(sent).toBeInstanceOf(FormData);
  expect(Object.fromEntries([...sent.entries()].filter(([, v]) => typeof v === "string"))).toEqual({
    fullName: "Ama Mensah",
    email: "ama@example.test",
    password: "harvest2026",
    region: "Ashanti",
    phoneNumber: "020 123 4567",
  });
  expect(sent.get("nationalId").name).toBe("id.png");
  expect(sent.get("farmRegistration").name).toBe("farm.pdf");
  expect(sent.get("businessCertificate").name).toBe("cert.jpg");
});

test("an email already in use is shown on the email field", async () => {
  const { user } = renderModal({
    onSubmit: vi.fn().mockResolvedValue({ success: false, status: 409, message: "Email already exists" }),
  });
  await fillDetails(user);
  await attachDocuments(user);
  await register(user);

  expect(await screen.findByText("A FarmBridge account already uses this email.")).toBeInTheDocument();
  expect(field("Email")).toHaveFocus();
  expect(field("Full name")).toHaveValue("Ama Mensah");
});

test.each([
  [{ status: 404, message: "Agent profile not found" }, "Finish setting up your agent profile before registering farmers."],
  [{ status: undefined, message: "Failed to fetch" }, "We couldn't reach FarmBridge. Check your connection and try again."],
  [{ status: 500, message: "Internal server error" }, "We couldn't register this farmer. Please try again."],
])("other failures are announced above the buttons", async (failure, message) => {
  const { user } = renderModal({ onSubmit: vi.fn().mockResolvedValue({ success: false, ...failure }) });
  await fillDetails(user);
  await attachDocuments(user);
  await register(user);
  expect(await screen.findByRole("alert")).toHaveTextContent(message);
});

test("while registering, both buttons are disabled", () => {
  renderModal({ isSubmitting: true });
  expect(screen.getByRole("button", { name: "Registering…" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
});

test("Cancel and Escape close it", async () => {
  const { user, onClose } = renderModal();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(2);
});

test("ids are unique to each form", () => {
  renderModal();
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByLabelText("Email", { selector: "input" }).id).not.toBe("email");
});
