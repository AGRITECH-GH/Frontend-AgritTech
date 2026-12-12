export const LABEL_CLASS = "mb-1 block text-sm font-medium text-foreground";

/** A text box; red when its field has a problem. */
export const inputClass = (invalid) =>
  `w-full rounded-xl border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 ${
    invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500" : "border-border focus:border-primary focus:ring-primary"
  }`;
