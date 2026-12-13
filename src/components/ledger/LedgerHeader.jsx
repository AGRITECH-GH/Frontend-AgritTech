import { FileDown } from "lucide-react";

/** The ledger's title and its download button. */
const LedgerHeader = ({ onDownloadPDF }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold text-foreground">Sales &amp; Transaction Ledger</h1>
      <p className="mt-0.5 text-sm text-muted">Detailed record of your agricultural business activities</p>
    </div>

    <button
      type="button"
      onClick={onDownloadPDF}
      className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
    >
      <FileDown className="h-4 w-4" />
      Download PDF Ledger
    </button>
  </div>
);

export default LedgerHeader;
