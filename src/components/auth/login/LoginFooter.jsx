import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { itemVariants } from "./loginStyles";

/** "Don't have an account? Sign Up", then where to get help. */
export default function LoginFooter({ signUpPath }) {
  return (
    <>
      <motion.p
        variants={itemVariants}
        className="text-center text-sm text-gray-500 mt-6"
      >
        Don&apos;t have an account?{" "}
        <Link
          to={signUpPath}
          className="text-green-500 font-bold hover:text-green-600 hover:underline transition-colors"
        >
          Sign Up
        </Link>
      </motion.p>

      <motion.p variants={itemVariants} className="mt-8 text-center text-xs text-gray-400">
        Trouble signing in?{" "}
        <Link to="/support" className="hover:underline">
          Get support
        </Link>
      </motion.p>
    </>
  );
}
