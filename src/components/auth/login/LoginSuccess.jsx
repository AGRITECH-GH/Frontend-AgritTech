import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sprout } from "lucide-react";
import { transition } from "@/motionConfig";

/** The short welcome shown after signing in, before the redirect. */
export default function LoginSuccess({ onGoHome }) {
  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={transition}
      className="w-full max-w-sm text-center"
    >
      <div className="flex justify-center mb-5">
        <span className="bg-green-100 text-green-500 rounded-full p-4">
          <Sprout size={32} />
        </span>
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Welcome back!
      </h2>
      <p className="text-gray-500 text-sm mb-7">
        You&apos;ve successfully signed in.
      </p>
      <Link
        to="/"
        onClick={onGoHome}
        className="inline-flex w-full items-center justify-center gap-2 py-3.5 rounded-full bg-green-500 hover:bg-green-600 transition-colors text-white font-bold text-sm"
      >
        Go to Home <ArrowRight size={16} />
      </Link>
    </motion.div>
  );
}
