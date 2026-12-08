import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

const CartAlert = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    role="alert"
    className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
  >
    <AlertCircle size={18} />
    {children}
  </motion.div>
);

export default CartAlert;
