import { describeCategoryOption, describeIconUrlProblem, flattenCategories } from "@/lib/categories";

describe("flattenCategories", () => {
  test("lists each parent then its subcategories, all by name", () => {
    const flat = flattenCategories([
      { id: "veg", name: "vegetables", children: [{ id: "root", name: "Roots" }, { id: "leaf", name: "Leafy" }] },
      { id: "grain", name: "Grains" },
    ]);
    expect(flat.map(({ category, depth }) => `${depth}:${category.id}`)).toEqual(["0:grain", "0:veg", "1:leaf", "1:root"]);
    expect(describeCategoryOption(flat[2])).toBe("vegetables › Leafy");
    expect(describeCategoryOption(flat[0])).toBe("Grains");
  });

  test("copes with no categories", () => {
    expect(flattenCategories(undefined)).toEqual([]);
  });
});

describe("describeIconUrlProblem", () => {
  test.each([
    ["", ""],
    ["https://res.cloudinary.com/demo/image/upload/veg.png", ""],
    ["http://res.cloudinary.com/demo/veg.png", "bad"],
    ["https://res.cloudinary.com.evil.test/veg.png", "bad"],
    ["veg.png", "bad"],
  ])("%s", (url, expected) => {
    expect(describeIconUrlProblem(url) ? "bad" : "").toBe(expected);
  });
});
