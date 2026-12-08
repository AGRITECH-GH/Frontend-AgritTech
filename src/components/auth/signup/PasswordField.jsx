import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock } from "lucide-react";
import { PASSWORD_RULE } from "@/lib/signUpForm";
import { inputClassName, itemVariants } from "./signUpStyles";

/** New-password input with a show/hide toggle and the password rule as a hint. */
export default function PasswordField({ value, error, onValueChange }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div variants={itemVariants} className="mb-2">
      <label htmlFor="signup-password" className="block text-sm text-gray-700 mb-1.5">
        Password
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <Lock size={16} />
        </span>
        <input
          id="signup-password"
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={Boolean(error)}
          placeholder="••••••••"
          autoComplete="new-password"
          className={inputClassName(error, "pl-10 pr-10")}
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label={
            showPassword ? "Hide password" : "Show password"
          }
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-red-500 mt-1">
          {error}
        </p>
      ) : (
        <p className="text-xs text-gray-400 mt-1">
          {PASSWORD_RULE}
        </p>
      )}
    </motion.div>
  );
}
