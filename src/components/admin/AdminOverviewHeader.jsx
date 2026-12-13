import { Download } from "lucide-react";

/** The overview's title, with the report download beside it. */
const AdminOverviewHeader = ({ onDownloadReport, downloading }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="pl-12 lg:pl-0">
      <h1 className="text-2xl font-bold text-foreground">Admin overview</h1>
      <p className="mt-0.5 text-sm text-muted">
        Marketplace figures, new listings and the newest users.
      </p>
    </div>

    <button
      type="button"
      onClick={onDownloadReport}
      disabled={downloading}
      className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      <Download aria-hidden="true" className="h-4 w-4" />
      {downloading ? "Preparing report…" : "Download report"}
    </button>
  </div>
);

export default AdminOverviewHeader;
