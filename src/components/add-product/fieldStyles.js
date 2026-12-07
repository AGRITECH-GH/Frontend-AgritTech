// Shared styling and error wiring for the Add Product form's fields.

const INPUT_BASE = "w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none";
const INPUT_VALID = "border-border focus:border-primary focus:ring-1 focus:ring-primary/20";
const INPUT_INVALID = "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500";

export const inputClassName = (hasError, extra = "") =>
  [INPUT_BASE, extra, hasError ? INPUT_INVALID : INPUT_VALID].filter(Boolean).join(" ");

export const errorIdFor = (fieldId) => `${fieldId}-error`;

/** aria attributes that tie a control to its error message. */
export const errorProps = (fieldId, error) => ({
  "aria-invalid": Boolean(error),
  "aria-describedby": error ? errorIdFor(fieldId) : undefined,
});
