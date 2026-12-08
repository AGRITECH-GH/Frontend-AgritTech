import { Button } from "@/components/ui/button";

export default function ProposalsLoadError({ message, onRetry }) {
  return (
    <div role="alert" className="mb-6 flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
      <p>{message}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
