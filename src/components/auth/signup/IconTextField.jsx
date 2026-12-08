import { motion } from "framer-motion";
import { inputClassName, itemVariants } from "./signUpStyles";

/** A labelled text input with a leading icon and its error underneath. */
export default function IconTextField({ id, label, icon: Icon, error, onValueChange, ...inputProps }) {
  return (
    <motion.div variants={itemVariants} className="mb-4">
      <label htmlFor={id} className="block text-sm text-gray-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon size={16} />
        </span>
        <input
          id={id}
          {...inputProps}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className={inputClassName(error)}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-500 mt-1">{error}</p>
      )}
    </motion.div>
  );
}
