import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

const CheckoutError = ({ message }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    role="alert"
  >
    <AlertCircle size={18} />
    {message}
  </motion.div>
);

export default CheckoutError;
