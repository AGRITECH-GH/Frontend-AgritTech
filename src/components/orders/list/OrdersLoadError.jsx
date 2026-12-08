import { AlertCircle } from "lucide-react";

/** Why the orders couldn't be loaded, with a way to try again. */
export default function OrdersLoadError({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle aria-hidden="true" size={18} className="shrink-0" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={() => onRetry()}
        className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
      >
        Try again
      </button>
    </div>
  );
}
