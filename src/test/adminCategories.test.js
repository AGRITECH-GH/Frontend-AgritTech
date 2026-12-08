import {
  countChildren,
  describeCreateProblem,
  describeEditProblem,
  editFormFor,
  describeSaveError,
  isHiding,
  isNameTaken,
  listUnclearableFields,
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

  test("count subcategories", () => {
    expect(countChildren({ children: [{}, {}] })).toBe(2);
    expect(countChildren({})).toBe(0);
  });

  const CATS = [{ id: "veg", name: "Vegetables", children: [{ id: "leaf", name: "Leafy greens" }] }];

  test("find a name already in use, subcategories included, case ignored", () => {
    expect(isNameTaken(" vegetables ", CATS)).toBe(true);
    expect(isNameTaken("LEAFY GREENS", CATS)).toBe(true);
    expect(isNameTaken("Vegetables", CATS, "veg")).toBe(false);
    expect(isNameTaken("Grains", CATS)).toBe(false);
    expect(describeCreateProblem({ name: "leafy greens", iconUrl: "" }, CATS)).toBe(
      "A category named “leafy greens” already exists.",
    );
    expect(describeCreateProblem({ name: "x".repeat(101), iconUrl: "" })).toMatch(/100 characters/);
  });

  test("only accept icons hosted on Cloudinary, unless an old icon is left as it was", () => {
    const form = { id: "veg", name: "Vegetables", iconUrl: "https://example.com/a.png" };
    expect(describeCreateProblem(form)).toMatch(/Cloudinary/);
    expect(describeCreateProblem({ ...form, iconUrl: "https://res.cloudinary.com/x/a.png" })).toBe("");
    expect(describeEditProblem(form, CATS, { iconUrl: "https://example.com/a.png" })).toBe("");
    expect(describeEditProblem(form, CATS, { iconUrl: "" })).toMatch(/Cloudinary/);
  });

  test("fill a subcategory's parent from the row it sits under", () => {
    expect(editFormFor({ id: "leaf", name: "Leafy greens" }, { id: "veg" }).parentId).toBe("veg");
  });

  test("name the emptied fields the server won't clear, and spot hiding", () => {
    const initial = { description: "d", iconUrl: "u", isActive: true };
    expect(listUnclearableFields(initial, { description: "", iconUrl: "" })).toEqual(["description", "icon"]);
    expect(listUnclearableFields(initial, { description: "new", iconUrl: "u" })).toEqual([]);
    expect(isHiding(initial, { isActive: false })).toBe(true);
    expect(isHiding({ isActive: false }, { isActive: false })).toBe(false);
  });

  test("explain save failures without server jargon", () => {
    expect(describeSaveError({ status: 409 }, "create")).toMatch(/already exists/);
    expect(describeSaveError({ status: 500, message: "Internal server error" }, "create")).toBe(
      "We couldn't create the category. Check that no other category has this name, then try again.",
    );
    expect(describeSaveError({ status: 400, message: "Name too short" }, "update")).toBe("Name too short");
  });
});
