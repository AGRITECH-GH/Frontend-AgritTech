import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

/** The result of checking an online payment, which the buyer can dismiss. */
export default function PaymentNotice({ notice, onDismiss }) {
  if (!notice.message) return null;
  return (
    <motion.div
      role={notice.type === "success" ? "status" : "alert"}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-5 flex items-center gap-3 rounded-2xl border p-4 text-sm ${
        notice.type === "success"
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {notice.type === "success" ? (
        <CheckCircle2 aria-hidden="true" size={18} className="shrink-0" />
      ) : (
        <AlertCircle aria-hidden="true" size={18} className="shrink-0" />
      )}
      <span className="flex-1">{notice.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-auto shrink-0 opacity-60 hover:opacity-100"
        aria-label="Dismiss payment message"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
}
