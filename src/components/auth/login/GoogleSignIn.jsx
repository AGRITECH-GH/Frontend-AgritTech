import { motion } from "framer-motion";
import GoogleIcon from "@/components/auth/GoogleIcon";
import { itemVariants } from "./loginStyles";

/** The "or continue with" divider, then Continue with Google. */
export default function GoogleSignIn({ onClick, disabled = false }) {
  return (
    <>
      <motion.div
        variants={itemVariants}
        className="flex items-center gap-3 my-5"
      >
        <span className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">
          or continue with
        </span>
        <span className="flex-1 h-px bg-gray-200" />
      </motion.div>

      <motion.button
        variants={itemVariants}
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="mb-5 flex w-full items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleIcon />
        Continue with Google
      </motion.button>
    </>
  );
}
