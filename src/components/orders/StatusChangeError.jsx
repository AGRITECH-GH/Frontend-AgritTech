import { AlertCircle } from "lucide-react";

/** Why the last status change failed. */
export default function StatusChangeError({ message, className }) {
  if (!message) return null;
  return (
    <div className={`flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 ${className}`}>
      <AlertCircle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}
