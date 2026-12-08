import { describeLoginError, describeOAuthError, getLoginDestination, validateLogin } from "@/lib/loginForm";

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

  test("ignores spaces around the email", () => {
    expect(validateLogin({ email: " user@example.com ", password: "x" })).toEqual({});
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
    expect(describeOAuthError("?error=whatever")).toBe("Google sign-in failed. Please try again.");
  });
});

describe("getLoginDestination", () => {
  test.each([
    [{ role: "BUYER" }, "/marketplace"],
    [{ role: "BUYER", redirectPath: "/checkout" }, "/checkout"],
    [{ role: "ADMIN" }, "/admin/dashboard"],
    [{ role: "ADMIN", redirectPath: "/admin/kyc" }, "/admin/kyc"],
    [{ role: "FARMER", redirectPath: "/farmer/inventory" }, "/farmer/inventory"],
    [{ role: "FARMER", redirectPath: "/farmer/inventory", roleSetupComplete: false }, "/complete-role-setup"],
    [{ role: "FARMER" }, "/farmer/dashboard"],
    [{ role: "AGENT" }, "/agent/dashboard"],
    [{ role: "FARMER", roleSetupComplete: false }, "/complete-role-setup"],
  ])("%o goes to %s", (input, path) => {
    expect(getLoginDestination(input).path).toBe(path);
  });
});

describe("describeLoginError", () => {
  test.each([
    [new TypeError("Failed to fetch"), /couldn't reach FarmBridge/],
    [Object.assign(new Error("Invalid email or password"), { status: 401 }), /don't match/],
    [Object.assign(new Error("Too many attempts"), { status: 429 }), /^Too many attempts$/],
    [Object.assign(new Error("Internal server error"), { status: 500 }), /on our side/],
  ])("%s", (err, expected) => {
    expect(describeLoginError(err)).toMatch(expected);
  });
});
