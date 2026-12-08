export const fieldClass = (invalid) =>
  `w-full rounded-xl border bg-white text-sm text-foreground outline-none transition-colors focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 ${
    invalid ? "border-red-400" : "border-border"
  }`;

export const ICON_SLOT = "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted";
