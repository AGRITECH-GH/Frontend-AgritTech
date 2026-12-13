export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2 hover:no-underline">
        Try again
      </button>
    </div>
  );
}
