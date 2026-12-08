export const HEADING_CLASS = "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted";
export const LAST_HEADING_CLASS = "px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted";

/** The orders tables' columns, with the size of each column's loading placeholder. */
export const FARMER_COLUMNS = [
  { heading: "Order", skeleton: "h-4 w-24" },
  { heading: "Buyer", skeleton: "h-4 w-28" },
  { heading: "Date", skeleton: "h-4 w-20" },
  { heading: "Your items", skeleton: "h-4 w-14" },
  { heading: "Your total", skeleton: "h-4 w-20" },
  { heading: "Status", skeleton: "h-6 w-20 rounded-full" },
  { heading: "Details", skeleton: "h-8 w-16 rounded-lg", wrapperClass: "flex justify-end" },
];
