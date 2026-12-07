/**
 * Tests for the Login form validate() logic.
 *
 * The validate function is extracted/replicated here so it can be unit-tested
 * independently — identical to the one inside Login.jsx.
 */

// ── Replicated validate function (same logic as Login.jsx) ─────────────────
function validate(form) {
    const e = {};
    if (!form.email.trim()) e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    return e;
}

// ──────────────────────────────────────────────────────────────────────────────

describe("Login validate()", () => {
    test("returns email error when email is empty", () => {
        const errors = validate({ email: "", password: "secret123" });
        expect(errors.email).toBe("Email address is required.");
        expect(errors.password).toBeUndefined();
    });

    test("returns email error for invalid email format", () => {
        const errors = validate({ email: "not-an-email", password: "secret123" });
        expect(errors.email).toBe("Enter a valid email address.");
    });

    test("returns password error when password is empty", () => {
        const errors = validate({ email: "user@example.com", password: "" });
        expect(errors.password).toBe("Password is required.");
        expect(errors.email).toBeUndefined();
    });

    test("returns no errors for valid credentials", () => {
        const errors = validate({ email: "user@example.com", password: "myPass1" });
        expect(Object.keys(errors)).toHaveLength(0);
    });

    test("trims whitespace-only email as empty", () => {
        const errors = validate({ email: "   ", password: "myPass1" });
        expect(errors.email).toBe("Email address is required.");
    });
});
