import { Plus } from "lucide-react";

export default function ProposalsHeader({ onCreate }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Barter Proposals</h1>
        <p className="mt-0.5 text-sm text-muted">Manage your active agricultural trades and requests.</p>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        Create Barter Offer
      </button>
    </div>
  );
}
