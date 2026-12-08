import { motion } from "framer-motion";
import ButtonSpinner from "@/components/auth/ButtonSpinner";
import { itemVariants } from "./signUpStyles";

/** The form's submit button, with a spinner while the account is created. */
export default function CreateAccountButton({ loading, disabled }) {
  return (
    <motion.button
      variants={itemVariants}
      type="submit"
      disabled={disabled}
      className="w-full py-3 rounded-full bg-green-500 hover:bg-green-600 disabled:opacity-70 transition-colors text-white font-bold text-sm flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <ButtonSpinner />
          Creating account…
        </>
      ) : (
        "Create Account"
      )}
    </motion.button>
  );
}
