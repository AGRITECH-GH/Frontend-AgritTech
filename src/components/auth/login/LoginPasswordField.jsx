import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock } from "lucide-react";
import FieldError from "./FieldError";
import { itemVariants, loginInputClassName } from "./loginStyles";

/** The password input with its show/hide toggle, the forgot-password link and its error. */
export default function LoginPasswordField({ value, error, onValueChange }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div variants={itemVariants}>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor="login-password" className="text-sm font-medium text-gray-700">
          Password
        </label>
        <Link
          to="/forgot-password"
          className="text-xs font-semibold text-green-500 hover:text-green-600 hover:underline transition-colors"
        >
          Forgot password?
        </Link>
      </div>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <Lock aria-hidden="true" size={16} />
        </span>
        <input
          id="login-password"
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-password-error" : undefined}
          className={loginInputClassName(error, "pl-10 pr-10")}
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <FieldError id="login-password-error" message={error} />
    </motion.div>
  );
}
