import {
  editFormFor,
  extractUsers,
  formatJoinedDate,
  getUsersPagination,
  normalizeUser,
  roleBadgeClass,
  roleLabel,
  toUsersQuery,
} from "@/lib/adminUsers";

describe("adminUsers", () => {
  test("finds the users array wherever the API puts it", () => {
    expect(extractUsers({ users: [1] })).toEqual([1]);
    expect(extractUsers({ data: { items: [2] } })).toEqual([2]);
    expect(extractUsers("nope")).toEqual([]);
  });

  test("works out pagination when the API leaves parts out", () => {
    expect(getUsersPagination({}, 2, 10, 35)).toEqual({ page: 2, limit: 10, total: 35, totalPages: 4 });
    expect(getUsersPagination({ pagination: { total: 5, totalPages: 1 } }, 1, 20, 0).total).toBe(5);
  });

  test("normalizes users from different shapes", () => {
    expect(normalizeUser({ _id: "x", name: "Ama", status: "ACTIVE", verified: 1 }, 0)).toMatchObject({
      id: "x", name: "Ama", isActive: true, isVerified: true, email: "No email", role: "UNKNOWN",
    });
    expect(normalizeUser({}, 3)).toMatchObject({ id: "user-3", name: "Unknown User", isActive: false });
  });

  test("builds the users query from the filters", () => {
    expect(toUsersQuery({ filters: { search: " ama ", role: "", isActive: "false" }, page: 2, limit: 10 })).toEqual({
      role: undefined, isActive: false, search: "ama", page: 2, limit: 10,
    });
    expect(toUsersQuery({ filters: { search: "", role: "BUYER", isActive: "" }, page: 1, limit: 20 })).toMatchObject({
      role: "BUYER", isActive: undefined, search: undefined,
    });
  });

  test("formats join dates and badge styles", () => {
    expect(formatJoinedDate(null)).toBe("-");
    expect(formatJoinedDate("bad")).toBe("-");
    expect(roleBadgeClass("farmer")).toBe("bg-green-50 text-green-700");
    expect(roleBadgeClass("OTHER")).toBe("bg-gray-100 text-gray-700");
  });

  test("names roles in words", () => {
    expect(roleLabel("FARMER")).toBe("Farmer");
    expect(roleLabel("agent")).toBe("Agent");
    expect(roleLabel("AUDITOR")).toBe("AUDITOR");
  });

  test("starts the edit form from the user", () => {
    expect(editFormFor({ role: "agent", isActive: 1, isVerified: 0 })).toEqual({
      role: "AGENT", isActive: true, isVerified: false,
    });
  });
});
