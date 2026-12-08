import {
  countChildren,
  describeCreateProblem,
  describeEditProblem,
  editFormFor,
  sortCategoriesById,
  toCreatePayload,
  toUpdatePayload,
} from "@/lib/adminCategories";

describe("editFormFor", () => {
  test("fills the form from a category", () => {
    expect(
      editFormFor({ id: " c1 ", name: "Veg", description: "d", icon_url: "u", parent: { id: "p" }, isActive: false }),
    ).toEqual({ id: "c1", name: "Veg", description: "d", iconUrl: "u", parentId: "p", isActive: false });
  });

  test("defaults to an active category with empty fields", () => {
    expect(editFormFor({ id: "c1" })).toEqual({
      id: "c1", name: "", description: "", iconUrl: "", parentId: "", isActive: true,
    });
  });
});

describe("payloads", () => {
  const form = { name: " Tubers ", description: " ", iconUrl: "", parentId: " p1 " };

  test("create leaves out empty optional fields", () => {
    expect(toCreatePayload(form)).toEqual({ name: "Tubers", description: undefined, iconUrl: undefined, parentId: "p1" });
  });

  test("update sends empty fields as null", () => {
    expect(toUpdatePayload({ ...form, isActive: 0 })).toEqual({
      name: "Tubers", description: null, iconUrl: null, parentId: "p1", isActive: false,
    });
  });
});

describe("checks and helpers", () => {
  test("need a name (and an id to edit)", () => {
    expect(describeCreateProblem({ name: " " })).toBe("Category name is required.");
    expect(describeEditProblem({ id: "", name: "x" })).toBe("Category ID is required for update.");
    expect(describeEditProblem({ id: "c", name: "x" })).toBe("");
  });

  test("count subcategories and sort by id", () => {
    expect(countChildren({ children: [{}, {}] })).toBe(2);
    expect(countChildren({})).toBe(0);
    expect(sortCategoriesById([{ id: "b" }, { id: "a" }]).map((c) => c.id)).toEqual(["a", "b"]);
  });
});
