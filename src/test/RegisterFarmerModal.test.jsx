/**
 * Acceptance tests for an agent registering a farmer: the form, what it
 * checks, and what it hands to onSubmit.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RegisterFarmerModal from "@/components/agent/RegisterFarmerModal";

const doc = (name, type = "image/png") => new File(["x"], name, { type });

const renderModal = (props = {}) => {
  const handlers = { onClose: vi.fn(), onSubmit: vi.fn().mockResolvedValue({ success: true }) };
  const view = render(<RegisterFarmerModal isOpen isSubmitting={false} {...handlers} {...props} />);
  return { user: userEvent.setup({ applyAccept: false }), view, ...handlers, ...props };
};

const fillDetails = async (user, overrides = {}) => {
  const values = {
    "Full Name": "Ama Mensah",
    Email: "ama@example.test",
    Password: "harvest2026",
    "Phone Number": "+233 20 123 4567",
    ...overrides,
  };
  for (const [label, value] of Object.entries(values)) {
    if (value) await user.type(screen.getByLabelText(label), value);
  }
  await user.selectOptions(screen.getByLabelText("Region"), "Ashanti");
};

const attachDocuments = async (user) => {
  await user.upload(screen.getByLabelText("National ID Image"), doc("id.png"));
  await user.upload(screen.getByLabelText("Farm Registration Image"), doc("farm.pdf", "application/pdf"));
  await user.upload(screen.getByLabelText("Business Certificate Image"), doc("cert.jpg", "image/jpeg"));
};

const registerButton = () => screen.getByRole("button", { name: "Register Farmer" });

test("renders nothing while closed", () => {
  renderModal({ isOpen: false });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("opens as a labelled dialog listing every region", () => {
  renderModal();
  expect(screen.getByRole("dialog", { name: "Register New Farmer" })).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "Ashanti" })).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "Select a region" })).toBeInTheDocument();
});

test("Register stays disabled until every field and document is filled in", async () => {
  const { user } = renderModal();
  expect(registerButton()).toBeDisabled();
  await fillDetails(user);
  expect(registerButton()).toBeDisabled();
  await attachDocuments(user);
  expect(registerButton()).toBeEnabled();
});

test.each([
  ["Email", "not-an-email"],
  ["Password", "short"],
  ["Phone Number", "12"],
])("an invalid %s keeps Register disabled", async (label, value) => {
  const { user } = renderModal();
  await fillDetails(user, { [label]: value });
  await attachDocuments(user);
  expect(registerButton()).toBeDisabled();
});

test("shows the name of each chosen document", async () => {
  const { user } = renderModal();
  await attachDocuments(user);
  expect(screen.getByText("✓ id.png")).toBeInTheDocument();
  expect(screen.getByText("✓ farm.pdf")).toBeInTheDocument();
  expect(screen.getByText("✓ cert.jpg")).toBeInTheDocument();
});

test("sends the details and documents as form data, trimmed", async () => {
  const { user, onSubmit } = renderModal();
  await fillDetails(user, { "Full Name": "  Ama Mensah  " });
  await attachDocuments(user);
  await user.click(registerButton());

  const sent = onSubmit.mock.calls[0][0];
  expect(sent).toBeInstanceOf(FormData);
  expect(Object.fromEntries([...sent.entries()].filter(([, v]) => typeof v === "string"))).toEqual({
    fullName: "Ama Mensah",
    email: "ama@example.test",
    password: "harvest2026",
    region: "Ashanti",
    phoneNumber: "+233 20 123 4567",
  });
  expect(sent.get("nationalId").name).toBe("id.png");
  expect(sent.get("farmRegistration").name).toBe("farm.pdf");
  expect(sent.get("businessCertificate").name).toBe("cert.jpg");
});

test("after a successful registration the form is emptied", async () => {
  const { user } = renderModal();
  await fillDetails(user);
  await attachDocuments(user);
  await user.click(registerButton());
  expect(screen.getByLabelText("Full Name")).toHaveValue("");
  expect(screen.queryByText("✓ id.png")).not.toBeInTheDocument();
});

test("a failed registration shows why and keeps what was typed", async () => {
  const { user } = renderModal({ onSubmit: vi.fn().mockResolvedValue({ success: false, message: "Email already exists" }) });
  await fillDetails(user);
  await attachDocuments(user);
  await user.click(registerButton());
  expect(await screen.findByText("Email already exists")).toBeInTheDocument();
  expect(screen.getByLabelText("Full Name")).toHaveValue("Ama Mensah");

  await user.type(screen.getByLabelText("Full Name"), "h");
  expect(screen.queryByText("Email already exists")).not.toBeInTheDocument();
});

test("a failure with no message gets a general one", async () => {
  const { user } = renderModal({ onSubmit: vi.fn().mockResolvedValue({ success: false }) });
  await fillDetails(user);
  await attachDocuments(user);
  await user.click(registerButton());
  expect(await screen.findByText("Unable to register farmer. Please try again.")).toBeInTheDocument();
});

test("while registering, both buttons are disabled", () => {
  renderModal({ isSubmitting: true });
  expect(screen.getByRole("button", { name: "Registering..." })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
});

test("Cancel, the close button and the backdrop all close it", async () => {
  const { user, onClose } = renderModal();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Close modal" }));
  await user.click(document.querySelector('[aria-hidden="true"].absolute'));
  expect(onClose).toHaveBeenCalledTimes(3);
});
