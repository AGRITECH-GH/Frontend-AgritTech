import { AlertCircle, RefreshCw } from "lucide-react";

/** Shown in place of results when listings couldn't be loaded. */
export default function ListingsLoadError({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-12 text-center">
      <AlertCircle className="mx-auto h-6 w-6 text-red-600" aria-hidden="true" />
      <p className="mt-2 text-base font-medium text-red-800">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
