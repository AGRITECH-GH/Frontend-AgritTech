// The bulk-upload CSV format for listings: its columns, a downloadable
// template and how to read the server's upload report.

export const CSV_REQUIRED_COLUMNS = ["title", "categoryId", "pricePerUnit", "quantity", "unit", "location"];
export const CSV_OPTIONAL_COLUMNS = [
  "description",
  "listingType",
  "harvestDate",
  "minimumOrderQty",
  "negotiable",
  "isDraft",
];

const TEMPLATE_SAMPLE_ROW = [
  "Fresh Tomatoes",
  "YOUR_CATEGORY_ID",
  "15.5",
  "200",
  "KG",
  "Tamale Warehouse A",
  "A-grade tomatoes",
  "SELL",
  "2026-05-20",
  "25",
  "true",
  "false",
];
const TEMPLATE_FILE_NAME = "listing_bulk_upload_template.csv";

export const buildCsvTemplate = () =>
  `${[...CSV_REQUIRED_COLUMNS, ...CSV_OPTIONAL_COLUMNS].join(",")}\n${TEMPLATE_SAMPLE_ROW.join(",")}\n`;

export const downloadCsvTemplate = () => {
  const blob = new Blob([buildCsvTemplate()], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = TEMPLATE_FILE_NAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const isCsvFileName = (name) => name.toLowerCase().endsWith(".csv");

/** The message and failed rows to show for a bulk-upload response. */
export const summarizeCsvUpload = (response) => {
  const summary = response?.summary || null;
  const failedRows = Array.isArray(response?.results)
    ? response.results.filter((row) => row?.status === "failed")
    : [];
  return {
    isError: false,
    message: `Processed ${summary?.totalRows || 0} rows. Created ${summary?.createdCount || 0}, failed ${summary?.failedCount || 0}.`,
    summary,
    failedRows,
  };
};
