/** Replacing a temporary password: nothing else opens until it is done. */
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { authService } from "@/lib";
import { AuthContext } from "@/context/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import SetPassword from "@/pages/SetPassword";

vi.mock("@/lib", () => ({ authService: { changePassword: vi.fn() } }));

const logout = vi.fn().mockResolvedValue();

const App = ({ mustChangePassword = true }) => {
  const [user, setUser] = useState({ id: "f1", role: "FARMER", mustChangePassword });
  const updateUser = (changes) => setUser((previous) => ({ ...previous, ...changes }));
  return (
    <AuthContext.Provider value={{ user, isAuthenticated: true, loading: false, updateUser, logout }}>
      <MemoryRouter initialEntries={["/farmer/dashboard"]}>
        <Routes>
          <Route path="/farmer/dashboard" element={<ProtectedRoute><p>Dashboard</p></ProtectedRoute>} />
          <Route path="/set-password" element={<ProtectedRoute><SetPassword /></ProtectedRoute>} />
          <Route path="/login" element={<p>Log in page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

const fill = async (user, temporary, own, again = own) => {
  for (const [label, value] of [["Temporary password", temporary], ["Your new password", own], ["New password again", again]]) {
    await user.clear(screen.getByLabelText(label));
    if (value) await user.type(screen.getByLabelText(label), value);
  }
  await user.click(screen.getByRole("button", { name: "Save my password" }));
};

beforeEach(() => vi.clearAllMocks());

test("comes before any other page, and opens them once done", async () => {
  authService.changePassword.mockResolvedValue({ accessToken: "new" });
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole("heading", { name: "Choose your own password" })).toBeInTheDocument();
  expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();

  await fill(user, "Temporary1", "Harvest2026");

  expect(await screen.findByText("Dashboard")).toBeInTheDocument();
  expect(authService.changePassword).toHaveBeenCalledWith({ currentPassword: "Temporary1", newPassword: "Harvest2026" });
});

test.each([
  ["", "Harvest2026", "Harvest2026", "Enter the temporary password your agent gave you."],
  ["Temporary1", "Temporary1", "Temporary1", "Choose a password that's different from the temporary one."],
  ["Temporary1", "short", "short", /at least 8 characters/],
  ["Temporary1", "Harvest2026", "Harvest2027", "New passwords do not match."],
])("refuses %o, %o, %o", async (temporary, own, again, message) => {
  const user = userEvent.setup();
  render(<App />);
  await fill(user, temporary, own, again);
  expect(screen.getByRole("alert")).toHaveTextContent(message);
  expect(authService.changePassword).not.toHaveBeenCalled();
});

test("lets them log out instead", async () => {
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(await screen.findByText("Log in page")).toBeInTheDocument();
});

test("everyone else goes straight to their page", () => {
  render(<App mustChangePassword={false} />);
  expect(screen.getByText("Dashboard")).toBeInTheDocument();
});
