import { ExternalLink } from "lucide-react";
import { isPdfDocument } from "@/lib/kycSubmissions";

/** One uploaded KYC document: a PDF frame, an image, or a missing note. */
const DocumentPreview = ({ title, url }) => {
  if (!url) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 bg-surface/60 p-4 text-sm text-muted">
        {title} is missing.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted">Uploaded farmer document</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface"
        >
          Open
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {isPdfDocument(url) ? (
        <iframe src={url} title={title} className="h-80 w-full bg-surface" />
      ) : (
        <img src={url} alt={title} className="h-80 w-full bg-surface object-contain" />
      )}
    </div>
  );
};

export default DocumentPreview;
