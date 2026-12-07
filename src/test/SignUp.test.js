/**
 * Tests for the SignUp form validate() logic.
 *
 * The validate function is extracted/replicated here so it can be unit-tested
 * independently — identical to the one inside SignUp.jsx.
 */

// ── Replicated validate function (same logic as SignUp.jsx) ────────────────
function validate(form, agreed) {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!form.email.trim()) e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 8 || !/\d/.test(form.password))
        e.password = "Must be at least 8 characters long and include a number.";
    if (!agreed) e.terms = "You must agree to the terms to continue.";
    return e;
}

const validForm = { name: "Jane Doe", email: "jane@example.com", password: "SecureP1" };

// ──────────────────────────────────────────────────────────────────────────────

describe("SignUp validate()", () => {
    test("returns name error when name is empty", () => {
        const errors = validate({ ...validForm, name: "" }, true);
        expect(errors.name).toBe("Full name is required.");
    });

    test("returns name error when name is whitespace only", () => {
        const errors = validate({ ...validForm, name: "   " }, true);
        expect(errors.name).toBe("Full name is required.");
    });

    test("returns email error when email is empty", () => {
        const errors = validate({ ...validForm, email: "" }, true);
        expect(errors.email).toBe("Email address is required.");
    });

    test("returns email error for invalid format", () => {
        const errors = validate({ ...validForm, email: "bad@@email" }, true);
        expect(errors.email).toBe("Enter a valid email address.");
    });

    test("returns password error when password is missing", () => {
        const errors = validate({ ...validForm, password: "" }, true);
        expect(errors.password).toBe("Password is required.");
    });

    test("returns password error when password is too short", () => {
        const errors = validate({ ...validForm, password: "Ab1" }, true);
        expect(errors.password).toBe(
            "Must be at least 8 characters long and include a number."
        );
    });

    test("returns password error when password has no digit", () => {
        const errors = validate({ ...validForm, password: "NoDigitsHere" }, true);
        expect(errors.password).toBe(
            "Must be at least 8 characters long and include a number."
        );
    });

    test("returns terms error when agreed is false", () => {
        const errors = validate(validForm, false);
        expect(errors.terms).toBe("You must agree to the terms to continue.");
    });

    test("returns no errors for fully valid input", () => {
        const errors = validate(validForm, true);
        expect(Object.keys(errors)).toHaveLength(0);
    });
});
