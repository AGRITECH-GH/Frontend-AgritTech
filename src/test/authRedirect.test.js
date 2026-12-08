import {
  getLoginPath,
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
