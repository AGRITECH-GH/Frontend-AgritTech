export const LABEL_CLASS = "mb-2 block text-sm font-medium text-foreground";

export const inputClass = (invalid = false) =>
  `w-full rounded-lg border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
    invalid ? "border-red-400" : "border-border"
  }`;

export const SECONDARY_BUTTON_CLASS =
  "rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-70";

export const PRIMARY_BUTTON_CLASS =
  "rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70";
