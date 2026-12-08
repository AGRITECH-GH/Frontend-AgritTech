import { motion } from "framer-motion";
import { itemVariants } from "./signUpStyles";

const Spinner = () => (
  <svg
    className="animate-spin h-4 w-4 text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v8H4z"
    />
  </svg>
);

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
          <Spinner />
          Creating account…
        </>
      ) : (
        "Create Account"
      )}
    </motion.button>
  );
}
