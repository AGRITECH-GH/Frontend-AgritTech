import { getDisplayRole, getInitials, getProfilePhotoUrl, hasRole, isEmailVerified } from "@/lib/userProfile";

describe("userProfile", () => {
    test.each([
        [{ role: "FARMER" }, "Farmer"],
        [{ role: "agent" }, "Agent"],
        [{}, "User"],
        [null, "User"],
    ])("display role of %j is %s", (user, expected) => {
        expect(getDisplayRole(user)).toBe(expected);
    });

    test("hasRole ignores case", () => {
        expect(hasRole({ role: "farmer" }, "FARMER")).toBe(true);
        expect(hasRole({ role: "AGENT" }, "FARMER")).toBe(false);
    });

    test("email verification reads the first flag that is set", () => {
        expect(isEmailVerified({ isVerified: true })).toBe(true);
        expect(isEmailVerified({ isVerified: false, emailVerified: true })).toBe(false);
        expect(isEmailVerified({ emailVerified: true })).toBe(true);
        expect(isEmailVerified({})).toBe(false);
    });

    test("photo URL falls back through the known fields", () => {
        expect(getProfilePhotoUrl({ avatarUrl: "a.jpg", photoUrl: "p.jpg" })).toBe("a.jpg");
        expect(getProfilePhotoUrl({})).toBeNull();
    });

    test.each([
        [{ fullName: "Ama Serwaa Mensah" }, "AS"],
        [{ name: "kofi" }, "K"],
        [{ fullName: "  Ama   Mensah " }, "AM"],
        [null, "U"],
    ])("initials of %j are %s", (user, expected) => {
        expect(getInitials(user)).toBe(expected);
    });
});
