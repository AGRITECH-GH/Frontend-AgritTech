import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import FieldError from "./FieldError";
import { itemVariants, loginInputClassName } from "./loginStyles";

/** The email input with its envelope icon and error. */
export default function EmailField({ value, error, onValueChange }) {
  return (
    <motion.div variants={itemVariants}>
      <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
        Email Address
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <Mail aria-hidden="true" size={16} />
        </span>
        <input
          id="login-email"
          type="email"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="name@company.com"
          autoComplete="email"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-email-error" : undefined}
          className={loginInputClassName(error, "pl-10 pr-4")}
        />
      </div>
      <FieldError id="login-email-error" message={error} />
    </motion.div>
  );
}
