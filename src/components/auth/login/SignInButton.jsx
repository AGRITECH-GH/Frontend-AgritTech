import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ButtonSpinner from "@/components/auth/ButtonSpinner";
import { itemVariants } from "./loginStyles";

/** The form's submit button, with a spinner while signing in. */
export default function SignInButton({ loading }) {
  return (
    <motion.button
      variants={itemVariants}
      type="submit"
      disabled={loading}
      className="w-full py-3.5 rounded-full bg-green-500 hover:bg-green-600 active:bg-green-700 disabled:opacity-70 transition-colors text-white font-bold text-sm flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <ButtonSpinner />
          Signing in…
        </>
      ) : (
        <>
          Sign In
          <ArrowRight size={16} strokeWidth={2.5} />
        </>
      )}
    </motion.button>
  );
}
