import {
  EMPTY_SIGN_UP_FORM,
  PASSWORD_RULE,
  getLoginPath,
  getSafeRedirect,
  getVerifyEmailPath,
  toSignUpPayload,
  validateSignUp,
} from "@/lib/signUpForm";

const basics = { ...EMPTY_SIGN_UP_FORM, name: "Jane Doe", email: "jane@example.com", password: "SecureP1" };
const doc = (name) => new File(["x"], name);

describe("validateSignUp", () => {
  const check = (form, role = "BUYER", agreed = true) => validateSignUp({ form, role, agreed });

  test("accepts a complete buyer", () => {
    expect(check(basics)).toEqual({});
  });

  test("needs a role and agreement", () => {
    expect(check(basics, "", false)).toEqual({
      role: "Please select a user type to continue.",
      terms: "You must agree to the terms to continue.",
    });
  });

  test("checks name, email and password", () => {
    expect(check({ ...basics, name: "  ", email: "", password: "" })).toEqual({
      name: "Full name is required.",
      email: "Email address is required.",
      password: "Password is required.",
    });
    expect(check({ ...basics, email: "bad@@email" }).email).toBe("Enter a valid email address.");
    expect(check({ ...basics, password: "Ab1" }).password).toBe(PASSWORD_RULE);
    expect(check({ ...basics, password: "NoDigitsHere" }).password).toBe(PASSWORD_RULE);
  });

  test("needs a farmer's region and three documents", () => {
    expect(Object.keys(check(basics, "FARMER")).sort()).toEqual([
      "assignedRegion",
      "businessCertificateImage",
      "farmRegistrationImage",
      "nationalIdImage",
    ]);
    const farmer = {
      ...basics,
      assignedRegion: "Ashanti",
      nationalIdImage: doc("a"),
      farmRegistrationImage: doc("b"),
      businessCertificateImage: doc("c"),
    };
    expect(check(farmer, "farmer")).toEqual({});
  });

  test("needs an agent's region, a commission from 0 to 100 and a bio", () => {
    expect(check(basics, "AGENT")).toEqual({
      assignedRegion: "Region is required.",
      commissionRate: "Commission rate is required.",
      bio: "Bio is required for agent registration.",
    });
    const agent = { ...basics, assignedRegion: "Volta", commissionRate: "101", bio: "Hi" };
    expect(check(agent, "AGENT")).toEqual({
      commissionRate: "Commission rate must be between 0 and 100.",
    });
    expect(check({ ...agent, commissionRate: "0" }, "AGENT")).toEqual({});
  });
});

describe("toSignUpPayload", () => {
  test("sends only the basics for a buyer", () => {
    expect(Object.fromEntries(toSignUpPayload(basics, "BUYER").entries())).toEqual({
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "SecureP1",
      role: "BUYER",
    });
  });

  test("adds the farmer's region and documents", () => {
    const payload = toSignUpPayload(
      { ...basics, assignedRegion: "Bono", nationalIdImage: doc("id"), farmRegistrationImage: doc("farm"), businessCertificateImage: doc("cert") },
      "FARMER",
    );
    expect(payload.get("region")).toBe("Bono");
    expect(payload.get("nationalId").name).toBe("id");
    expect(payload.get("farmRegistration").name).toBe("farm");
    expect(payload.get("businessCertificate").name).toBe("cert");
  });

  test("adds the agent's details with the bio trimmed", () => {
    const payload = toSignUpPayload({ ...basics, assignedRegion: "Oti", commissionRate: "4", bio: " Hi " }, "AGENT");
    expect(payload.get("assignedRegion")).toBe("Oti");
    expect(payload.get("commissionRate")).toBe("4");
    expect(payload.get("bio")).toBe("Hi");
  });
});

describe("redirect paths", () => {
  test("keeps only local redirects", () => {
    expect(getSafeRedirect("?redirect=%2Fcart")).toBe("/cart");
    expect(getSafeRedirect("?redirect=https%3A%2F%2Fevil.test")).toBe("");
    expect(getSafeRedirect("")).toBe("");
  });

  test("builds the log-in and verify-email links", () => {
    expect(getLoginPath("")).toBe("/login");
    expect(getLoginPath("/cart")).toBe("/login?redirect=%2Fcart");
    expect(getVerifyEmailPath("a@b.co", "")).toBe("/verify-email?email=a%40b.co");
    expect(getVerifyEmailPath("a@b.co", "/cart")).toBe("/verify-email?email=a%40b.co&redirect=%2Fcart");
  });
});
