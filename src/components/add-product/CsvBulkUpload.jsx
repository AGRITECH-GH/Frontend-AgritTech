import { useState } from "react";
import { listingsService } from "@/lib";
import {
  CSV_REQUIRED_COLUMNS,
  CSV_OPTIONAL_COLUMNS,
  downloadCsvTemplate,
  isCsvFileName,
  summarizeCsvUpload,
} from "@/lib/listingCsv";

const FailedRowsTable = ({ rows }) => (
  <div className="mt-3 overflow-x-auto rounded-lg border border-red-200 bg-red-50/30">
    <table className="w-full min-w-[520px] text-left text-xs">
      <thead className="border-b border-red-200 bg-red-50">
        <tr>
          <th className="px-3 py-2 font-semibold text-red-700">Row</th>
          <th className="px-3 py-2 font-semibold text-red-700">Errors</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={`csv-row-${row.row}`} className="border-b border-red-100 last:border-b-0">
            <td className="px-3 py-2 align-top font-medium text-red-700">{row.row}</td>
            <td className="px-3 py-2 text-red-700">
              {Array.isArray(row.errors) ? row.errors.join(", ") : "Unknown validation error"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const uploadError = (message) => ({ isError: true, message, failedRows: [] });

/** Create many listings at once from a CSV file. */
const CsvBulkUpload = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event) => {
    setFile(event.target.files?.[0] || null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setResult(uploadError("Please select a CSV file first."));
      return;
    }
    if (!isCsvFileName(file.name)) {
      setResult(uploadError("Only .csv files are supported."));
      return;
    }

    setIsUploading(true);
    setResult(null);
    try {
      setResult(summarizeCsvUpload(await listingsService.bulkUploadCsv(file)));
    } catch (err) {
      setResult(uploadError(err.message || "CSV upload failed."));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mb-6 rounded-lg border border-border bg-surface/30 p-4">
      <p className="text-sm font-semibold text-foreground">Bulk CSV Upload</p>
      <p className="mt-1 text-xs text-muted">
        {`Required CSV columns: ${CSV_REQUIRED_COLUMNS.join(", ")}. Optional: ${CSV_OPTIONAL_COLUMNS.join(", ")}.`}
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="csv-upload" className="sr-only">
          Upload CSV file
        </label>
        <input
          id="csv-upload"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="block w-full rounded-lg border border-border bg-white px-3 py-2 text-sm sm:max-w-md"
        />
        <button
          type="button"
          onClick={downloadCsvTemplate}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface"
        >
          Download Template
        </button>
        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading}
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {isUploading ? "Uploading CSV..." : "Upload CSV"}
        </button>
      </div>
      {result && (
        <p className={`mt-2 text-xs ${result.isError ? "text-red-600" : "text-green-700"}`}>
          {result.message}
        </p>
      )}
      {result?.failedRows?.length > 0 && <FailedRowsTable rows={result.failedRows} />}
    </div>
  );
};

export default CsvBulkUpload;
