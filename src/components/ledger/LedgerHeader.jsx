import { FileDown } from "lucide-react";

/** The ledger's title and the button to download what the table shows; busy while the PDF is prepared. */
const LedgerHeader = ({ onDownloadPDF, canDownload, preparing, pdfError }) => (
  <div className="mb-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Sales &amp; Transaction Ledger</h1>
        <p className="mt-0.5 text-sm text-muted">Detailed record of your agricultural business activities</p>
      </div>

      <button
        type="button"
        onClick={onDownloadPDF}
        disabled={!canDownload || preparing}
        className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FileDown aria-hidden="true" className="h-4 w-4" />
        {preparing ? "Preparing PDF…" : "Download PDF Ledger"}
      </button>
    </div>
    {pdfError && (
      <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
        {pdfError}
      </p>
    )}
  </div>
);

export default LedgerHeader;
