import { useEffect } from "react";

const DISMISS_AFTER_MS = 3000;

/** The result of accepting or declining an offer; it clears itself. */
export default function ActionNotice({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = setTimeout(onDismiss, DISMISS_AFTER_MS);
    return () => clearTimeout(timeoutId);
  }, [notice, onDismiss]);

  if (!notice) return null;
  return (
    <div
      className={`mb-6 rounded-xl border p-3 text-sm ${
        notice.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {notice.message}
    </div>
  );
}
