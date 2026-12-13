/**
 * Tests for the role setup helpers: checking answers and wording errors.
 */
import {
    describeRemaining,
    describeSetupSaveError,
    describeStatusLoadError,
    isGhanaPhoneNumber,
    validateRoleSetup,
} from "@/lib/roleSetup";

const farmerForm = (overrides = {}) => ({
    phoneNumber: "0240000000",
    region: "Ashanti",
    assignedRegion: "",
    commissionRate: "",
    bio: "",
    nationalId: null,
    farmRegistration: null,
    businessCertificate: null,
    ...overrides,
});

describe("isGhanaPhoneNumber", () => {
    test("accepts local and international forms, with spaces or dashes", () => {
        expect(isGhanaPhoneNumber("024 000 0000")).toBe(true);
        expect(isGhanaPhoneNumber("+233 24 000 0000")).toBe(true);
        expect(isGhanaPhoneNumber("233-24-000-0000")).toBe(true);
        expect(isGhanaPhoneNumber("12345")).toBe(false);
        expect(isGhanaPhoneNumber("024 000 000")).toBe(false);
    });
});

describe("validateRoleSetup", () => {
    test("only asks a farmer for the documents the server doesn't have", () => {
        expect(validateRoleSetup("FARMER", farmerForm(), ["businessCertificate"])).toEqual({
            businessCertificate: "Upload your business certificate.",
        });
        expect(validateRoleSetup("FARMER", farmerForm(), [])).toEqual({});
    });

    test("checks an agent's region, commission and bio", () => {
        const form = farmerForm({ assignedRegion: "", commissionRate: "abc", bio: " " });
        expect(validateRoleSetup("AGENT", form, [])).toEqual({
            assignedRegion: "Choose the region you cover.",
            commissionRate: "Enter a rate from 2% to 10%.",
            bio: "Write a short bio.",
        });
        expect(validateRoleSetup("AGENT", { ...form, assignedRegion: "Volta", commissionRate: "10", bio: "Hi" }, [])).toEqual({});
    });
});

describe("wording", () => {
    test("counts what is left", () => {
        expect(describeRemaining([])).toBe("");
        expect(describeRemaining(["bio"])).toBe("1 thing left");
        expect(describeRemaining(["bio", "region"])).toBe("2 things left");
    });

    test("explains load and save failures without the server's internals", () => {
        expect(describeStatusLoadError(new TypeError("Failed to fetch"))).toMatch(/couldn't reach FarmBridge/);
        expect(describeStatusLoadError({ status: 500 })).toBe("We couldn't load your account setup. Please try again.");
        expect(describeSetupSaveError({ status: 500, message: "Internal server error" }).message).toBe(
            "We couldn't save your details. Please try again.",
        );
        expect(describeSetupSaveError({ status: 400, message: "Commission rate must be between 2% and 10%" }).message).toBe(
            "Commission rate must be between 2% and 10%",
        );
        expect(describeSetupSaveError({ status: 429 }).message).toMatch(/Wait a few minutes/);
    });
});
