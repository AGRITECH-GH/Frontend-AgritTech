import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";

vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const LocationProbe = () => {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
};

const renderAt = (path, allowedRoles) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/orders/:id" element={<ProtectedRoute allowedRoles={allowedRoles}>secret page</ProtectedRoute>} />
        <Route path="*" element={null} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  test("sends a signed-out visitor to log in, set to come back", () => {
    useAuth.mockReturnValue({ isAuthenticated: false, loading: false, user: null });
    renderAt("/orders/ord-1?tab=items");
    expect(screen.getByTestId("location")).toHaveTextContent("/login?redirect=%2Forders%2Ford-1%3Ftab%3Ditems");
  });

  test("shows the page to a signed-in user with an allowed role", () => {
    useAuth.mockReturnValue({ isAuthenticated: true, loading: false, user: { role: "BUYER" } });
    renderAt("/orders/ord-1", ["BUYER"]);
    expect(screen.getByText("secret page")).toBeInTheDocument();
  });

  test("sends another role home", () => {
    useAuth.mockReturnValue({ isAuthenticated: true, loading: false, user: { role: "FARMER" } });
    renderAt("/orders/ord-1", ["BUYER"]);
    expect(screen.getByTestId("location")).toHaveTextContent("/farmer/dashboard");
  });
});
