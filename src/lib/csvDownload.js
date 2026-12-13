/** One CSV value, always quoted, with inner quotes doubled. */
export const csvEscape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

/** Saves the header and rows as a CSV file with the given name. */
export const triggerCsvDownload = (filename, headers, rows) => {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  const url = window.URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
