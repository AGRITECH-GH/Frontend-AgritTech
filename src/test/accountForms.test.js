import {
    validatePasswordChange,
    validateEmailChange,
    toProfileUpdate,
    hasAllKycDocuments,
    toKycFormData,
} from "@/lib/accountForms";

describe("validatePasswordChange", () => {
    const form = (overrides) => ({
        currentPassword: "old",
        newPassword: "newpass123",
        confirmNewPassword: "newpass123",
        ...overrides,
    });

    test("accepts a valid change", () => {
        expect(validatePasswordChange(form())).toBe("");
    });

    test.each([
        [{ currentPassword: "" }, "Current password and new password are required."],
        [{ newPassword: "short1", confirmNewPassword: "short1" }, "New password must be at least 8 characters and include a number."],
        [{ newPassword: "longenough", confirmNewPassword: "longenough" }, "New password must be at least 8 characters and include a number."],
        [{ confirmNewPassword: "different1" }, "New passwords do not match."],
    ])("rejects %j", (overrides, message) => {
        expect(validatePasswordChange(form(overrides))).toBe(message);
    });
});

describe("validateEmailChange", () => {
    test("needs both fields and a valid address", () => {
        expect(validateEmailChange({ newEmail: " a@b.co ", password: "x" })).toBe("");
        expect(validateEmailChange({ newEmail: "   ", password: "x" })).toBe("New email and current password are required.");
        expect(validateEmailChange({ newEmail: "a@b", password: "x" })).toBe("Enter a valid new email address.");
    });
});

describe("toProfileUpdate", () => {
    const form = { fullName: " Ama ", phoneNumber: "", region: "Volta", bio: " Hi " };

    test("trims, leaves out blanks and keeps the bio for agents only", () => {
        expect(toProfileUpdate(form, { isAgent: false })).toEqual({
            fullName: "Ama",
            phoneNumber: undefined,
            region: "Volta",
        });
        expect(toProfileUpdate(form, { isAgent: true }).bio).toBe("Hi");
    });
});

describe("KYC documents", () => {
    const file = (name) => new File(["x"], name);
    const all = { nationalId: file("id"), farmRegistration: file("farm"), businessCertificate: file("cert") };

    test("all three are needed", () => {
        expect(hasAllKycDocuments(all)).toBe(true);
        expect(hasAllKycDocuments({ ...all, farmRegistration: null })).toBe(false);
    });

    test("form data carries each document under its field", () => {
        const data = toKycFormData(all);

        expect([...data.keys()]).toEqual(["nationalId", "farmRegistration", "businessCertificate"]);
        expect(data.get("businessCertificate").name).toBe("cert");
    });
});
