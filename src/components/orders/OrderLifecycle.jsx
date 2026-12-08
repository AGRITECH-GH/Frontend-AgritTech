import { CheckCircle2 } from "lucide-react";
import { getStatusMeta, LIFECYCLE } from "@/lib/orderUtils";

/** Pending → Confirmed → Dispatched → Delivered, with the steps reached ticked. */
export default function OrderLifecycle({ status }) {
  const currentIdx = LIFECYCLE.indexOf(status);
  return (
    <div className="mb-5 flex items-center gap-0">
      {LIFECYCLE.map((step, idx) => {
        const stepMeta = getStatusMeta(step);
        const done = idx <= currentIdx;
        const isLast = idx === LIFECYCLE.length - 1;
        return (
          <div key={step} className="flex flex-1 items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-white text-muted"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  idx + 1
                )}
              </div>
              <span
                className={`mt-1 hidden whitespace-nowrap text-[10px] font-medium sm:block ${done ? "text-primary" : "text-muted"}`}
              >
                {stepMeta.label}
              </span>
            </div>
            {!isLast && (
              <div
                className={`mx-1 h-0.5 flex-1 rounded ${done && idx < currentIdx ? "bg-primary" : "bg-border"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
