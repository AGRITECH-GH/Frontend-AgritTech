import { describeOAuthError, getLoginDestination, validateLogin } from "@/lib/loginForm";

describe("validateLogin", () => {
  test("needs an email and a password", () => {
    expect(validateLogin({ email: " ", password: "" })).toEqual({
      email: "Email address is required.",
      password: "Password is required.",
    });
  });

  test("needs a valid email", () => {
    expect(validateLogin({ email: "not-an-email", password: "x" })).toEqual({ email: "Enter a valid email address." });
  });

  test("passes a complete form", () => {
    expect(validateLogin({ email: "user@example.com", password: "myPass1" })).toEqual({});
  });
});

describe("describeOAuthError", () => {
  test("explains the codes the backend sends", () => {
    expect(describeOAuthError("?error=google_failed")).toBe("Google sign-in failed. Please try again.");
    expect(describeOAuthError("?error=oauth_email_conflict")).toMatch(/already registered/);
    expect(describeOAuthError("")).toBe("");
  });
});

describe("getLoginDestination", () => {
  test.each([
    [{ role: "BUYER" }, "/marketplace"],
    [{ role: "BUYER", redirectPath: "/checkout" }, "/checkout"],
    [{ role: "ADMIN", redirectPath: "/checkout" }, "/admin/dashboard"],
    [{ role: "FARMER" }, "/farmer/dashboard"],
    [{ role: "AGENT" }, "/agent/dashboard"],
    [{ role: "FARMER", roleSetupComplete: false }, "/complete-role-setup"],
  ])("%o goes to %s", (input, path) => {
    expect(getLoginDestination(input).path).toBe(path);
  });
});
