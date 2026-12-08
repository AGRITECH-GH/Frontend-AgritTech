import { motion } from "framer-motion";
import { itemVariants } from "./signUpStyles";

/** The terms checkbox that must be ticked before an account is created. */
export default function TermsAgreement({ checked, error, onChange }) {
  return (
    <motion.div variants={itemVariants} className="mt-4 mb-5">
      <label className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 accent-green-500 w-4 h-4 flex-shrink-0 cursor-pointer"
        />
        <span className="text-xs text-gray-600 leading-relaxed">
          By creating an account, you agree to our{" "}
          <span className="text-green-600 font-medium">
            Terms of Service
          </span>{" "}
          and{" "}
          <span className="text-green-600 font-medium">
            Privacy Policy
          </span>
          .
        </span>
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-500 mt-1 ml-6">
          {error}
        </p>
      )}
    </motion.div>
  );
}
