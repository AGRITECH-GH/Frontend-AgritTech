/** The admin sidebar shows the signed-in admin without pages passing it in. */
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { adminService } from "@/lib";
import { REFUNDS_CHANGED_EVENT } from "@/lib/refunds";
import { useAuth } from "@/context/useAuth";
import AdminSidebar from "@/components/admin/AdminSidebar";

vi.mock("@/lib", () => ({ adminService: { getRefunds: vi.fn(), getListingsToReview: vi.fn() } }));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const owe = (count) => adminService.getRefunds.mockResolvedValue({ owed: { count, amount: 10 * count } });

beforeEach(() => {
  owe(0);
  adminService.getListingsToReview.mockResolvedValue({ pagination: { total: 3 } });
});

const renderSidebar = (user) => {
  useAuth.mockReturnValue({ user, logout: vi.fn() });
  render(
    <MemoryRouter>
      <AdminSidebar />
    </MemoryRouter>,
  );
};

test("shows the signed-in admin's name, initial and email", () => {
  renderSidebar({ fullName: "Ada Owusu", email: "ada@example.test" });

  expect(screen.getAllByText("Ada Owusu").length).toBeGreaterThan(0);
  expect(screen.getAllByText("ada@example.test").length).toBeGreaterThan(0);
  expect(screen.getAllByText("A").length).toBeGreaterThan(0);
});

test("falls back to Admin when the name is unknown", () => {
  renderSidebar({ email: "ops@example.test" });

  expect(screen.getAllByText("Admin").length).toBeGreaterThan(0);
});

test("counts the refunds waiting to be sent, and follows when one is", async () => {
  owe(2);
  renderSidebar({ fullName: "Ada Owusu" });
  expect((await screen.findAllByRole("link", { name: "Refunds 2 waiting" })).length).toBeGreaterThan(0);

  owe(0);
  await act(async () => {
    window.dispatchEvent(new CustomEvent(REFUNDS_CHANGED_EVENT));
  });
  expect(screen.queryByText("2")).not.toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Refunds" }).length).toBeGreaterThan(0);
});

test("counts the listings waiting for review", async () => {
  renderSidebar({ fullName: "Ada Owusu" });
  expect((await screen.findAllByRole("link", { name: "Listing Reviews 3 waiting" })).length).toBeGreaterThan(0);
});
