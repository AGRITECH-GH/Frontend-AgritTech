import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

const CLASS = "mb-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700";

/** Why the orders couldn't be loaded. The buyer view fades it in. */
export default function OrdersLoadError({ message, animated = false }) {
  if (!message) return null;
  const content = (
    <>
      <AlertCircle size={18} />
      {message}
    </>
  );
  if (!animated) return <div className={CLASS}>{content}</div>;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={CLASS}>
      {content}
    </motion.div>
  );
}
