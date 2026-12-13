// Spreadsheets run a cell starting with one of these as a formula.
const FORMULA_START = /^[=+\-@\t\r]/;

// Tells Excel the file is UTF-8, so "₵" and accented names come out right.
const UTF8_BOM = "﻿";

/**
 * One CSV value, always quoted, with inner quotes doubled. Text that a
 * spreadsheet would run as a formula gets an apostrophe in front.
 */
export const csvEscape = (value) => {
  let text = String(value ?? "");
  if (typeof value === "string" && FORMULA_START.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

/** The header and rows as CSV text. */
export const buildCsv = (headers, rows) => [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");

/** Saves the header and rows as a CSV file with the given name. */
export const triggerCsvDownload = (filename, headers, rows) => {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const blob = new Blob([UTF8_BOM + buildCsv(headers, rows)], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
