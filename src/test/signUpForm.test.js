import {
  EMPTY_SIGN_UP_FORM,
  PASSWORD_RULE,
  describeDocumentProblem,
  placeSignUpError,
  toSignUpPayload,
  validateSignUp,
} from "@/lib/signUpForm";

const basics = { ...EMPTY_SIGN_UP_FORM, name: "Jane Doe", email: "jane@example.com", password: "SecureP1" };
const doc = (name, type = "image/png") => new File(["x"], name, { type });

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

  test("matches the server's name and password limits", () => {
    expect(check({ ...basics, name: " A " }).name).toBe("Enter at least 2 characters.");
    expect(check({ ...basics, name: "A".repeat(101) }).name).toBe("Use 100 characters or fewer.");
    expect(check({ ...basics, password: "1".repeat(129) }).password).toBe("Use 128 characters or fewer.");
    expect(check({ ...basics, email: "  jane@example.com " })).toEqual({});
  });

  test("rejects a farmer document the server would refuse", () => {
    const farmer = {
      ...basics,
      assignedRegion: "Ashanti",
      nationalIdImage: doc("id.heic", "image/heic"),
      farmRegistrationImage: doc("b.png"),
      businessCertificateImage: doc("c.pdf", "application/pdf"),
    };
    expect(check(farmer, "FARMER")).toEqual({ nationalIdImage: "Use a JPG, PNG, WEBP or PDF file." });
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

describe("describeDocumentProblem", () => {
  test("accepts JPG, PNG, WEBP and PDF up to 10 MB", () => {
    expect(describeDocumentProblem(doc("a.jpg", "image/jpeg"))).toBe("");
    expect(describeDocumentProblem(doc("a.webp", "image/webp"))).toBe("");
    expect(describeDocumentProblem(doc("a.pdf", "application/pdf"))).toBe("");
  });

  test("falls back to the extension when the browser gives no type", () => {
    expect(describeDocumentProblem(doc("scan.PDF", ""))).toBe("");
    expect(describeDocumentProblem(doc("scan.heic", ""))).toBe("Use a JPG, PNG, WEBP or PDF file.");
  });

  test("names the size of a file that is too large", () => {
    const big = doc("big.png");
    Object.defineProperty(big, "size", { value: 12.5 * 1024 * 1024 });
    expect(describeDocumentProblem(big)).toBe("This file is 12.5 MB. Each document must be 10 MB or less.");
  });
});

describe("placeSignUpError", () => {
  const apiError = (message, status, data = {}) => Object.assign(new Error(message), { status, data });

  test("puts a taken email under the email field", () => {
    expect(placeSignUpError(apiError("Email already exists", 409))).toEqual({
      field: "email",
      message: "An account with this email already exists. Log in instead.",
    });
  });

  test("puts password rules under the password field", () => {
    const error = apiError("Password must be at least 8 characters and contain at least one number", 400);
    expect(placeSignUpError(error).field).toBe("password");
  });

  test("shows validation details and large uploads above the form", () => {
    expect(placeSignUpError(apiError("Validation failed", 400, { errors: ["fullName is too short"] }))).toEqual({
      field: "form",
      message: "fullName is too short",
    });
    expect(placeSignUpError(apiError("File is too large", 413)).message).toBe(
      "A document is too large. Each must be 10 MB or less.",
    );
  });

  test("replaces server-side crashes with a plain retry message", () => {
    expect(placeSignUpError(apiError("Internal server error", 500))).toEqual({
      field: "form",
      message: "We couldn't create your account. Please try again.",
    });
    expect(placeSignUpError(apiError("Too many attempts, please try again after 15 minutes", 429)).message).toBe(
      "Too many attempts, please try again after 15 minutes",
    );
  });
});
