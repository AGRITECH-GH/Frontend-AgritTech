import { FileText, X } from "lucide-react";
import { DOCUMENT_ACCEPT, DOCUMENT_HINT } from "@/lib/farmerRegistration";
import { LABEL_CLASS } from "./fieldStyles";

/** One KYC document: choose a photo or PDF, see which one, change or remove it. */
export default function DocumentField({ id, document, file, error, onChoose }) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {document.label}
      </label>
      <div
        className={`flex items-center gap-3 rounded-xl border bg-surface px-3 py-2 focus-within:ring-1 ${
          error ? "border-red-400 focus-within:ring-red-500" : "border-border focus-within:ring-primary"
        }`}
      >
        <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <span className={`min-w-0 flex-1 truncate text-sm ${file ? "text-foreground" : "text-muted"}`}>
          {file ? file.name : "No file chosen"}
        </span>
        <label className="shrink-0 cursor-pointer text-sm font-semibold text-primary hover:underline">
          {file ? "Change" : "Choose file"}
          <input
            id={id}
            type="file"
            accept={DOCUMENT_ACCEPT}
            onChange={(e) => {
              const chosen = e.target.files?.[0] || null;
              e.target.value = "";
              if (chosen) onChoose(document.field, chosen);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            className="sr-only"
          />
        </label>
        {file && (
          <button
            type="button"
            onClick={() => onChoose(document.field, null)}
            aria-label={`Remove ${file.name}`}
            className="shrink-0 rounded p-0.5 text-muted hover:text-red-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={hintId} className="mt-1 text-xs text-muted">
        {DOCUMENT_HINT}
      </p>
      {error && (
        <p id={errorId} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
