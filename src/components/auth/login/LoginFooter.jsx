import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { itemVariants } from "./loginStyles";

/** "Don't have an account? Sign Up", then the small print links. */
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

      <motion.div
        variants={itemVariants}
        className="flex items-center justify-center gap-5 mt-8"
      >
        {["Privacy Policy", "Terms of Service", "Support"].map((item) => (
          <a
            key={item}
            href="#"
            className="text-xs text-gray-400 hover:underline"
          >
            {item}
          </a>
        ))}
      </motion.div>
    </>
  );
}
