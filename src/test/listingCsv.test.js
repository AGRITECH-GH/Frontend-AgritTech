import { buildCsvTemplate, isCsvFileName, summarizeCsvUpload } from "@/lib/listingCsv";

describe("buildCsvTemplate", () => {
    test("has the header row and one sample row with matching columns", () => {
        const [header, sample, trailing] = buildCsvTemplate().split("\n");

        expect(header).toBe(
            "title,categoryId,pricePerUnit,quantity,unit,location,description,listingType,harvestDate,minimumOrderQty,negotiable,isDraft",
        );
        expect(sample.split(",")).toHaveLength(header.split(",").length);
        expect(trailing).toBe("");
    });
});

describe("isCsvFileName", () => {
    test.each([
        ["listings.csv", true],
        ["LISTINGS.CSV", true],
        ["listings.csv.txt", false],
        ["listings", false],
    ])("%s → %s", (name, expected) => {
        expect(isCsvFileName(name)).toBe(expected);
    });
});

describe("summarizeCsvUpload", () => {
    test("reports counts and keeps only failed rows", () => {
        const result = summarizeCsvUpload({
            summary: { totalRows: 2, createdCount: 1, failedCount: 1 },
            results: [{ row: 2, status: "created" }, { row: 3, status: "failed" }],
        });

        expect(result.message).toBe("Processed 2 rows. Created 1, failed 1.");
        expect(result.failedRows).toEqual([{ row: 3, status: "failed" }]);
        expect(result.isError).toBe(false);
    });

    test("copes with an empty response", () => {
        expect(summarizeCsvUpload(undefined)).toEqual({
            isError: false,
            message: "Processed 0 rows. Created 0, failed 0.",
            summary: null,
            failedRows: [],
        });
    });
});
