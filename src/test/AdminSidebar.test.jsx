/** The admin sidebar shows the signed-in admin without pages passing it in. */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import AdminSidebar from "@/components/admin/AdminSidebar";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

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
