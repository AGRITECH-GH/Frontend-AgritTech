import { motion } from "framer-motion";
import { itemVariants } from "./loginStyles";

/** Stay signed in for 30 days instead of 7. */
export default function RememberMe({ checked, onChange }) {
  return (
    <motion.label variants={itemVariants} className="flex items-center gap-2 text-sm text-gray-600">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300 accent-green-500"
      />
      Keep me signed in for 30 days
    </motion.label>
  );
}
