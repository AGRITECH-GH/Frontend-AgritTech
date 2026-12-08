import {
  getLoginPath,
  getLoginPathFrom,
  getSafeRedirect,
  getSignUpPath,
  getVerifyEmailPath,
  rememberPostVerifyRedirect,
  takePostVerifyRedirect,
  toSafeRedirect,
} from "@/lib/authRedirect";

describe("safe redirects", () => {
  test("keeps only paths on this site", () => {
    expect(getSafeRedirect("?redirect=%2Fcart")).toBe("/cart");
    expect(getSafeRedirect("?redirect=https%3A%2F%2Fevil.test")).toBe("");
    expect(getSafeRedirect("")).toBe("");
  });

  test("rejects protocol-relative paths", () => {
    expect(toSafeRedirect("//evil.test")).toBe("");
    expect(toSafeRedirect("/\\evil.test")).toBe("");
    expect(toSafeRedirect("/orders?tab=open")).toBe("/orders?tab=open");
  });
});

describe("auth paths", () => {
  test("carry the redirect along", () => {
    expect(getLoginPath("")).toBe("/login");
    expect(getLoginPath("/cart")).toBe("/login?redirect=%2Fcart");
    expect(getLoginPath("//evil.test")).toBe("/login");
    expect(getLoginPath("/login?redirect=%2Fcart")).toBe("/login");
    expect(getSignUpPath("/cart")).toBe("/signup?redirect=%2Fcart");
    expect(getVerifyEmailPath("a@b.co", "")).toBe("/verify-email?email=a%40b.co");
    expect(getVerifyEmailPath("a@b.co", "/cart")).toBe("/verify-email?email=a%40b.co&redirect=%2Fcart");
  });
});

describe("post-verification redirect", () => {
  beforeEach(() => localStorage.clear());

  test("is returned once", () => {
    rememberPostVerifyRedirect("/cart");
    expect(takePostVerifyRedirect()).toBe("/cart");
    expect(takePostVerifyRedirect()).toBe("");
  });

  test("is cleared by a sign-up without one", () => {
    rememberPostVerifyRedirect("/cart");
    rememberPostVerifyRedirect("");
    expect(takePostVerifyRedirect()).toBe("");
  });

  test("ignores an unsafe stored value", () => {
    localStorage.setItem("fb_after_verify", "//evil.test");
    expect(takePostVerifyRedirect()).toBe("");
  });
});

describe("getLoginPathFrom", () => {
  test("comes back to the page the user is on", () => {
    expect(getLoginPathFrom({ pathname: "/orders/ord-1", search: "?x=1" })).toBe("/login?redirect=%2Forders%2Ford-1%3Fx%3D1");
    expect(getLoginPathFrom({ pathname: "/marketplace/l1", search: "" })).toBe("/login?redirect=%2Fmarketplace%2Fl1");
  });

  test("sends users home instead of back to the general pages", () => {
    expect(getLoginPathFrom({ pathname: "/marketplace", search: "?search=yam" })).toBe("/login");
    expect(getLoginPathFrom({ pathname: "/", search: "" })).toBe("/login");
  });

  test("never comes back to a sign-in page", () => {
    expect(getLoginPathFrom({ pathname: "/signup", search: "" })).toBe("/login");
  });
});
