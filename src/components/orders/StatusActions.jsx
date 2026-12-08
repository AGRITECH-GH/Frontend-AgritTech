import { getStatusMeta } from "@/lib/orderUtils";
import { ACTION_LABELS } from "@/lib/orderList";

/** A button for each status the order can move to; the one being saved shows a spinner. */
export default function StatusActions({ transitions, updatingStatus, onChange, className }) {
  if (transitions.length === 0) return null;
  return (
    <div className={className}>
      {transitions.map((status) => {
        const sm = getStatusMeta(status);
        const isLoading = updatingStatus === status;
        return (
          <button
            key={status}
            type="button"
            onClick={() => onChange(status)}
            disabled={!!updatingStatus}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${sm.bg} ${sm.color} hover:opacity-80`}
          >
            {isLoading ? (
              <span aria-hidden="true" className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${sm.dot}`} />
            )}
            {ACTION_LABELS[status] || `Mark ${sm.label}`}
          </button>
        );
      })}
    </div>
  );
}
